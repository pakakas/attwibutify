import generateCSS from "./generateCSS";
import { ATTR_NAMES } from "./registry";
import { readFile } from "fs/promises";
import { existsSync } from "fs";

// Tulis ulang attwind.css 200 ms setelah file terakhir dimuat (Bun tidak punya onEnd).
let timer: ReturnType<typeof setTimeout> | undefined;
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    generateCSS().catch((e) => console.error("[attwind plugin]", e));
  }, 200);
}

// Bungkus nilai attr ekspresi Svelte ({expr}) pakai kutip supaya HTMLRewriter
// bisa parse. Hanya menyentuh markup — <script>/<style> dibiarkan utuh.
const EXPR_ATTR = /=(\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})/g;
function quoteExprAttrs(markup: string): string {
  return markup.replace(EXPR_ATTR, (match, expr) => {
    if (!expr.includes('"')) return `="${expr}"`;
    if (!expr.includes("'")) return `='${expr}'`;
    return match; // ada dua-duanya? benerin kode lu
  });
}
function normalizeExprAttrs(source: string): string {
  let out = "";
  let last = 0;
  const block = /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = block.exec(source)) !== null) {
    out += quoteExprAttrs(source.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + quoteExprAttrs(source.slice(last));
}

// Index setelah string literal yang mulai di `i` (menghormati escape).
function skipString(src: string, i: number): number {
  const q = src[i];
  for (let j = i + 1; j < src.length; j++) {
    if (src[j] === "\\") { j++; continue; }
    if (src[j] === q) return j + 1;
  }
  return src.length;
}

// Ambil substring bracket `open`..`close` dari `i` (menghormati nesting & string).
function matchBracket(src: string, i: number, open: string, close: string): string | null {
  let depth = 0;
  for (let j = i; j < src.length; j++) {
    const ch = src[j];
    if (ch === '"' || ch === "'" || ch === "`") { j = skipString(src, j) - 1; continue; }
    if (ch === open) depth++;
    else if (ch === close && --depth === 0) return src.slice(i, j + 1);
  }
  return null;
}

function splitTopLevel(s: string): string[] {
  const out: string[] = [];
  let depth = 0, start = 0;
  for (let j = 0; j < s.length; j++) {
    const ch = s[j];
    if (ch === '"' || ch === "'" || ch === "`") { j = skipString(s, j) - 1; continue; }
    if (ch === "(" || ch === "{" || ch === "[") depth++;
    else if (ch === ")" || ch === "}" || ch === "]") depth--;
    else if (ch === "," && depth === 0) { out.push(s.slice(start, j)); start = j + 1; }
  }
  out.push(s.slice(start));
  return out.map((a) => a.trim()).filter(Boolean);
}

// `const NAME = <literal>` di <script> — dipakai buat resolve argumen identifier (mis. styles.variants).
function scriptConsts(scope: string): Map<string, unknown> {
  const consts = new Map<string, unknown>();
  const scripts = [...scope.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join("\n");
  const re = /\bconst\s+([A-Za-z_$][\w$]*)\s*=\s*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(scripts)) !== null) {
    const at = m.index + m[0].length;
    const ch = scripts[at];
    let lit: string | null = null;
    if (ch === "{") lit = matchBracket(scripts, at, "{", "}");
    else if (ch === "[") lit = matchBracket(scripts, at, "[", "]");
    else if (ch === '"' || ch === "'" || ch === "`") lit = scripts.slice(at, skipString(scripts, at));
    if (lit) { try { consts.set(m[1], new Function(`return (${lit})`)()); } catch {} }
  }
  return consts;
}

function resolveArg(arg: string, consts: Map<string, unknown>): unknown {
  const a = arg.trim();
  const ch = a[0];
  if (ch === "{" || ch === "[") {
    const lit = matchBracket(a, 0, ch, ch === "{" ? "}" : "]");
    if (lit) { try { return new Function(`return (${lit})`)(); } catch {} }
    return undefined;
  }
  if (ch === '"' || ch === "'" || ch === "`") {
    try { return new Function(`return (${a})`)(); } catch { return undefined; }
  }
  const parts = a.split(".");
  if (!consts.has(parts[0])) return undefined;
  let v: any = consts.get(parts[0]);
  for (const p of parts.slice(1)) {
    if (v == null) return undefined;
    v = v[p];
  }
  return v;
}

// Daftarkan semua token class yang mungkin dipakai attrsBy()/attrsWhen(). attrsBy(key, variants)
// key-nya baru diketahui saat runtime, jadi kita daftarkan SELURUH nilai string di `variants`.
function collectSpreadAttrs(source: string, scope: string, add: (t: string) => void) {
  const consts = scriptConsts(scope);
  const push = (v: unknown): void => {
    if (typeof v === "string") {
      for (const t of v.split(/\s+/)) if (t) add(t);
    } else if (Array.isArray(v)) {
      for (const item of v) push(item);
    } else if (v && typeof v === "object") {
      for (const item of Object.values(v)) push(item);
    }
  };
  const re = /\battrs(By|When)\s*\(/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(source)) !== null) {
    const inner = matchBracket(source, m.index + m[0].length - 1, "(", ")");
    if (!inner) continue;
    // argumen ke-0 selalu key/cond; sisanya (variants / active+alternative) yang kita daftarkan.
    for (const arg of splitTopLevel(inner.slice(1, -1)).slice(1)) push(resolveArg(arg, consts));
  }
}

// Spread `{...expr}` di .tw gak bisa ditulis HTMLRewriter, jadi tukar dulu ke attr placeholder
// (`attwspread-N`). Setelah merge, placeholder ditukar lagi jadi `{...expr}` di output final.
function extractSpreads(tw: string): { text: string; spreads: string[] } {
  const spreads: string[] = [];
  let out = "";
  let i = 0;
  while (i < tw.length) {
    const ch = tw[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      const j = skipString(tw, i);
      out += tw.slice(i, j);
      i = j;
      continue;
    }
    if (ch === "{" && tw.startsWith("{...", i)) {
      const body = matchBracket(tw, i, "{", "}");
      if (body) {
        spreads.push(body.slice(1, -1).replace(/^\s*\.\.\.\s*/, ""));
        out += `attwspread-${spreads.length - 1}`;
        i += body.length;
        continue;
      }
    }
    out += ch;
    i++;
  }
  return { text: out, spreads };
}

export default async function transformSvelte(source: string, path: string): Promise<string> {
  const normalized = normalizeExprAttrs(source);

  // Daftarkan token dari attrsBy()/attrsWhen() yang ditulis inline di .svelte (bukan cuma .tw).
  // Tanpa ini, token yang cuma muncul via spread (mis. text-primary-foreground) gak pernah punya CSS.
  collectSpreadAttrs(source, source, (t) => ATTR_NAMES.add(t));

  // .tw opsional: kalau ada, baca + kumpulkan attr-nya (sekaligus daftarkan ke ATTR_NAMES).
  const twPath = path.replace(/\.svelte$/, ".tw");
  const hasTw = existsSync(twPath);
  const twAttrs: Array<{ tag: string; attrs: Array<[string, string]> }> = [];
  let spreads: string[] = [];
  if (hasTw) {
    const rawTw = await readFile(twPath, "utf-8");
    // attrsBy()/attrsWhen() di .tw: resolver-nya ambil const dari <script> .svelte (mis. styles.variants).
    collectSpreadAttrs(rawTw, source, (t) => ATTR_NAMES.add(t));
    const tw = extractSpreads(rawTw);
    spreads = tw.spreads;
    await new HTMLRewriter()
      .on("*", {
        element(el) {
          const attrs: Array<[string, string]> = [];
          for (const [name, value] of el.attributes) {
            if (value === "" && !/^attwspread-\d+$/.test(name)) ATTR_NAMES.add(name);
            attrs.push([name, value]);
          }
          twAttrs.push({ tag: el.tagName.toLowerCase(), attrs });
        },
      })
      .transform(new Response(tw.text))
      .text();
  }

  schedule();

  // Satu pass atas .svelte: daftarkan attr inline-nya ke ATTR_NAMES, lalu — kalau ada
  // .tw — tempel attr-nya secara posisional (document order).
  let idx = 0;
  const out = await new HTMLRewriter()
    .on("*", {
      element(el) {
        for (const [name, value] of el.attributes) {
          if (value === "") ATTR_NAMES.add(name);
        }

        const entry = twAttrs[idx];
        if (entry && entry.tag === el.tagName.toLowerCase()) {
          idx++;
          for (const [k, v] of entry.attrs) {
            if (!el.hasAttribute(k)) el.setAttribute(k, v);
          }
        }
      },
    })
    .transform(new Response(normalized))
    .text();

  // Tanpa .tw: kembalikan source apa adanya (cuma perlu registrasi ke ATTR_NAMES).
  if (!hasTw) return source;

  // Tukar balik placeholder spread jadi `{...expr}` supaya jalan saat runtime.
  let merged = out;
  spreads.forEach((expr, n) => {
    merged = merged.replace(`attwspread-${n}=""`, `{...${expr}}`);
  });
  return merged;
}

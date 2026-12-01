import { readFile, writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";


const ATTR_CSS: Record<string, string> = {
  // layout
  "flex": "display: flex",
  "inline-flex": "display: inline-flex",
  "inline-block": "display: inline-block",
  "flex-col": "flex-direction: column",
  "flex-1": "flex: 1",
  "items-center": "align-items: center",
  "items-start": "align-items: flex-start",
  "items-end": "align-items: flex-end",
  "justify-center": "justify-content: center",
  "justify-between": "justify-content: space-between",
  "justify-end": "justify-content: flex-end",
  "min-h-0": "min-height: 0",
  "mt-auto": "margin-top: auto",
  "space-y-4": "margin-top: 1rem", // child combinator handled separately
  "ring-3": "box-shadow: 0 0 0 3px var(--tw-ring-color, currentColor)",
  "pointer-events-none": "pointer-events: none",
  "shrink-0": "flex-shrink: 0",

  // sizing
  "h-screen": "height: 100vh",
  "h-full": "height: 100%",
  "w-full": "width: 100%",
  "w-2": "width: 0.5rem",
  "h-2": "height: 0.5rem",
  "max-w-2xl": "max-width: 42rem",
  "max-w-sm": "max-width: 24rem",
  "min-h-50px": "min-height: 50px",
  "size-full": "width: 100%; height: 100%",
  "sr-only": "position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border-width: 0",
  "animate-spinner-fade": "animation: spinner-fade 1.2s linear infinite",

  // overflow
  "overflow-y-auto": "overflow-y: auto",
  "overflow-visible": "overflow: visible",

  // spacing
  "p-4": "padding: 1rem",
  "p-8": "padding: 2rem",
  "p-3": "padding: 0.75rem",
  "px-1": "padding-left: 0.25rem; padding-right: 0.25rem",
  "px-2": "padding-left: 0.5rem; padding-right: 0.5rem",
  "px-4": "padding-left: 1rem; padding-right: 1rem",
  "py-2": "padding-top: 0.5rem; padding-bottom: 0.5rem",
  "py-2-5": "padding-top: 0.625rem; padding-bottom: 0.625rem",
  "pb-2": "padding-bottom: 0.5rem",
  "pr-1": "padding-right: 0.25rem",
  "pt-4": "padding-top: 1rem",
  "mb-1": "margin-bottom: 0.25rem",
  "mb-2": "margin-bottom: 0.5rem",
  "mb-4": "margin-bottom: 1rem",
  "gap-2": "gap: 0.5rem",

  // typography
  "text-xs": "font-size: 0.75rem; line-height: 1rem",
  "text-sm": "font-size: 0.875rem; line-height: 1.25rem",
  "text-lg": "font-size: 1.125rem; line-height: 1.75rem",
  "text-2xl": "font-size: 1.5rem; line-height: 2rem",
  "font-medium": "font-weight: 500",
  "font-semibold": "font-weight: 600",
  "tracking-tight": "letter-spacing: -0.025em",
  "leading-relaxed": "line-height: 1.625",
  "whitespace-pre-wrap": "white-space: pre-wrap",
  "text-center": "text-align: center",
  "capitalize": "text-transform: capitalize",

  // colors
  "bg-background": "background-color: var(--background)",
  "bg-card": "background-color: var(--card)",
  "bg-popover": "background-color: var(--popover)",
  "bg-primary": "background-color: var(--primary)",
  "bg-muted": "background-color: var(--muted)",
  "bg-transparent": "background-color: transparent",
  "bg-blue-500": "background-color: #3b82f6",
  "text-foreground": "color: var(--foreground)",
  "text-card-foreground": "color: var(--card-foreground)",
  "text-primary-foreground": "color: var(--primary-foreground)",
  "text-muted-foreground": "color: var(--muted-foreground)",

  // border
  "border": "border: 1px solid",
  "border-b": "border-bottom: 1px solid",
  "border-0": "border: 0",
  "border-none": "border: none",
  "border-border": "border-color: var(--border)",
  "border-border-40": "border-color: color-mix(in oklab, var(--border) 40%, transparent)",
  "rounded": "border-radius: 0.25rem",
  "rounded-md": "border-radius: 0.375rem",
  "rounded-lg": "border-radius: 0.5rem",
  "rounded-xl": "border-radius: 0.75rem",
  "rounded-3xl": "border-radius: 1.5rem",
  "rounded-full": "border-radius: 9999px",

  // shadow
  "shadow-xs": "box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)",

  // position
  "absolute": "position: absolute",
  "relative": "position: relative",
  "fixed": "position: fixed",
  "sticky": "position: sticky",
  "inset-0": "inset: 0",
  "mx-auto": "margin-left: auto; margin-right: auto",
  "size-full": "width: 100%; height: 100%",
  "sr-only": "position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border-width: 0",
  "animate-spinner-fade": "animation: spinner-fade 1.2s linear infinite",
  "max-w-5xl": "max-width: 64rem",
  "text-pretty": "text-wrap: pretty",
  "translate-y-px": "translate: 0 1px",

  // misc
  "resize-none": "resize: none",
  "animate-pulse": "animation: pulse 2s cubic-bezier(0.4,0,0.6,1) infinite",
};

const IGNORE = new Set([
]);

// ===== Plugin =====
const found = new Set<string>();

const SPACING_SCALE: Record<string, string> = {
  "0": "0",
  "1": "0.25rem",
  "1.5": "0.375rem",
  "2": "0.5rem",
  "2.5": "0.625rem",
  "3": "0.75rem",
  "3.5": "0.875rem",
  "4": "1rem",
  "5": "1.25rem",
  "6": "1.5rem",
  "8": "2rem",
  "10": "2.5rem",
  "12": "3rem",
  "14": "3.5rem",
  "16": "4rem",
  "20": "5rem",
  "24": "6rem",
  "28": "7rem",
  "32": "8rem",
  "36": "9rem",
  "40": "10rem",
  "44": "11rem",
  "48": "12rem",
  "52": "13rem",
  "56": "14rem",
  "60": "15rem",
  "64": "16rem",
  "72": "18rem",
  "80": "20rem",
  "96": "24rem",
};

// prefix → CSS properties
const SPACING_PREFIX: Record<string, string[]> = {
  "p": ["padding"],
  "px": ["padding-left", "padding-right"],
  "py": ["padding-top", "padding-bottom"],
  "pt": ["padding-top"],
  "pr": ["padding-right"],
  "pb": ["padding-bottom"],
  "pl": ["padding-left"],
  "m": ["margin"],
  "mx": ["margin-left", "margin-right"],
  "my": ["margin-top", "margin-bottom"],
  "mt": ["margin-top"],
  "mr": ["margin-right"],
  "mb": ["margin-bottom"],
  "ml": ["margin-left"],
  "gap": ["gap"],
};

function resolveAttr(attr: string): string | null {
  // 1. Exact match (non-numeric)
  if (ATTR_CSS[attr]) return ATTR_CSS[attr];

  // 2. Spacing pattern: prefix-N
  const m = attr.match(/^(p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap)-([\d.]+)$/);
  if (m) {
    const [, prefix, val] = m;
    const size = SPACING_SCALE[val] ?? `${Number(val) * 0.25}rem`;
    if (SPACING_PREFIX[prefix]) {
      return SPACING_PREFIX[prefix].map(p => `${p}: ${size}`).join("; ");
    }
  }

  // 3. Font size: text-N (N = xs, sm, base, lg, xl, 2xl, 3xl...)
  const t = attr.match(/^text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl)$/);
  if (t) {
    const FONT: Record<string, string> = {
      xs: "font-size: 0.75rem; line-height: 1rem",
      sm: "font-size: 0.875rem; line-height: 1.25rem",
      base: "font-size: 1rem; line-height: 1.5rem",
      lg: "font-size: 1.125rem; line-height: 1.75rem",
      xl: "font-size: 1.25rem; line-height: 1.75rem",
      "2xl": "font-size: 1.5rem; line-height: 2rem",
      "3xl": "font-size: 1.875rem; line-height: 2.25rem",
      "4xl": "font-size: 2.25rem; line-height: 2.5rem",
      "5xl": "font-size: 3rem; line-height: 1",
    };
    return FONT[t[1]];
  }

  // 4. Width/Height/Size dinamis: {w|h|min-w|max-w|min-h|max-h|size}-N
  const wh = attr.match(/^(w|h|min-w|max-w|min-h|max-h|size)-([\d.]+)$/);
  if (wh) {
    const size = SPACING_SCALE[wh[2]] ?? `${Number(wh[2]) * 0.25}rem`;
    if (wh[1] === "size") return `width: ${size}; height: ${size}`;
    const PROP: Record<string, string> = { w: "width", h: "height", "min-w": "min-width", "max-w": "max-width", "min-h": "min-height", "max-h": "max-height" };
    return `${PROP[wh[1]]}: ${size}`;
  }

  // 5. Ukuran dinamis: {w|h|min-w|max-w|min-h|max-h}-{angka}{pct|px|rem|em|vh|vw}  (mis. max-w-85pct, min-h-50px)
  const dyn = attr.match(/^(w|h|min-w|max-w|min-h|max-h)-(\d+(?:\.\d+)?)(pct|px|rem|em|vh|vw)$/);
  if (dyn) {
    const PROP: Record<string, string> = { w: "width", h: "height", "min-w": "min-width", "max-w": "max-width", "min-h": "min-height", "max-h": "max-height" };
    const UNIT: Record<string, string> = { pct: "%", px: "px", rem: "rem", em: "em", vh: "vh", vw: "vw" };
    return `${PROP[dyn[1]]}: ${dyn[2]}${UNIT[dyn[3]]}`;
  }

  // 6. Konvensi nama aman-Svelte:
  //    "-divN"  = "/N"  (opasitas warna)  → text-muted-foreground-div85 = text-muted-foreground/85
  //    "negN"   = "-N"  (nilai negatif)   → z-neg10 = -z-10, mt-neg4 = -mt-4
  const COLOR_PROP: Record<string, string> = { text: "color", bg: "background-color", border: "border-color" };
  const op = attr.match(/^(text|bg|border)-([a-z][a-z0-9-]*?)-div(\d{1,3})$/);
  if (op) {
    const [, kind, name, pct] = op;
    return `${COLOR_PROP[kind]}: color-mix(in oklab, var(--${name}) ${pct}%, transparent)`;
  }

  const z = attr.match(/^z-(neg)?(\d+)$/);
  if (z) return `z-index: ${z[1] ? "-" : ""}${z[2]}`;

  const neg = attr.match(/^(p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap)-neg([\d.]+)$/);
  if (neg && SPACING_PREFIX[neg[1]]) {
    const raw = SPACING_SCALE[neg[2]] ?? `${Number(neg[2]) * 0.25}rem`;
    const size = raw === "0" ? "0" : `-${raw}`;
    return SPACING_PREFIX[neg[1]].map((p) => `${p}: ${size}`).join("; ");
  }

  return null;
}

async function generateTWCSS() {
  const rules: string[] = [];

  for (const attr of found) {
    const css = resolveAttr(attr.split(":").pop()!);
    if (css && attr.split(":").slice(0, -1).every((v) => /^(hover|focus|active|disabled|not-aria-[a-z-]+)$/.test(v))) {
      rules.push(`[${attr.replace(/[^a-zA-Z0-9_-]/g, (c) => "\\" + c)}]${attr.split(":").slice(0, -1).map((v) => v.replace(/^not-aria-(.+)$/, ":not([aria-$1])").replace(/^[a-z]+$/, ":$&")).join("")} {\n  ${css};\n}`); // escape titik dll.
    }
  }

  // Special: space-y-4 needs child combinator
  if (found.has("space-y-4")) {
    rules.push(`[space-y-4] > * + * {\n  margin-top: 1rem;\n}`);
  }

  // Keyframes
  if (found.has("animate-pulse")) {
    rules.push(`@keyframes pulse {\n  50% { opacity: 0.5; }\n}`);
  }

  // Responsive
  rules.push(`@media (min-width: 640px) {\n  [sm\\:p-6] { padding: 1.5rem; }\n}`);
  rules.push(`@media (min-width: 768px) {\n  [md\\:p-8] { padding: 2rem; }\n}`);

  const css = `/* Auto-generated from Svelte attributes */\n/* ${found.size} attributes found */\n\n${rules.join("\n\n")}\n`;
  const outDir = "static";
  const version = ''

  if (!existsSync(outDir))
    await mkdir(outDir, { recursive: true });

  await writeFile(join(outDir, `attwibutify${version}.css`), css, "utf-8");
  console.log(`✓ bundle.css generated (${found.size} attrs, ${rules.length} rules)`);
}

// Tulis ulang tw.css 200 ms setelah .svelte terakhir dimuat (Bun tidak punya onEnd).
let timer: ReturnType<typeof setTimeout> | undefined;
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => generateTWCSS().catch((e) => console.error("attwibutify plugin:", e)), 200);
}

function collect(source: string) {
  // Extract template (between <script>...</script> and </script>)
  const template = source
    .replace(/<script[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/g, "");

  // Find all bare attributes (no value, not in IGNORE)
  let tag;
  const attrRegex = /<([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
  while ((tag = attrRegex.exec(template)) !== null) {
    const attrStr = tag[2];
    // Split by whitespace, ambil yang bare (tanpa =)
    for (const token of attrStr.split(/\s+/)) {
      if (!token || token.includes("=")) continue;
      // if (isValid(token))
      found.add(token);
    }
  }

  let tm;
  const ternaryRegex = /\.\.\.\s*attrs\(\s*[^)]*\?\s*["']([^"']+)["']\s*:\s*["']([^"']+)["']\s*\)/g;
  while ((tm = ternaryRegex.exec(template)) !== null) {
    for (const attr of tm[1].split(/\s+/)) if (attr) found.add(attr);
    for (const attr of tm[2].split(/\s+/)) if (attr) found.add(attr);
  }

  const whenRegex = /\.\.\.\s*attrsWhen\(\s*[^,]+,\s*["']([^"']+)["'](?:\s*,\s*["']([^"']+)["'])?\s*\)/g;
  while ((tm = whenRegex.exec(template)) !== null) {
    for (const attr of tm[1].split(/\s+/)) if (attr) found.add(attr);
    if (tm[2]) for (const attr of tm[2].split(/\s+/)) if (attr) found.add(attr);
  }

  const byRegex = /\.\.\.\s*attrsBy\(\s*[^,]+,\s*\{([\s\S]*?)\}\s*\)/g;
  while ((tm = byRegex.exec(template)) !== null) {
    const strRegex = /["']([^"']+)["']/g;
    let sm;
    while ((sm = strRegex.exec(tm[1])) !== null) {
      for (const attr of sm[1].split(/\s+/)) if (attr) found.add(attr);
    }
  }
}

const SRC_DIR = "src";
async function scanSources() {
  if (!existsSync(SRC_DIR))
    return console.warn(`attwibutify plugin: folder "${SRC_DIR}" tidak ada (cwd=${process.cwd()})`);
  for await (const f of new Bun.Glob("**/*.svelte").scan({ cwd: SRC_DIR }))
    collect(await readFile(join(SRC_DIR, f), "utf-8"));
}

export default {
  name: "attwibutify",
  setup(build) {
    build.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
      const source = await readFile(path, "utf-8");

      collect(source);
      schedule();
    });

    build.onStart(async () => {
      console.log("attwibutify plugin: start");
      await scanSources();
      await generateTWCSS();
    });
  },
}

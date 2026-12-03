import { ATTR_CSS, SPACING_PREFIX, SPACING_SCALE } from "./registry";

export default function resolveAttr(attr: string): string | null {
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
    const PROP: Record<string, string> = {
      "w": "width", h: "height", "min-w": "min-width",
      "max-w": "max-width","min-h": "min-height", "max-h": "max-height"
    };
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
}

import resolveAttr from "./resolveAttr";
import { writeFile, mkdir } from "fs/promises";
import { ATTR_NAMES } from "./registry";
import { existsSync } from "fs";
import { join } from "path";


export default async function generateCSS() {
  const rules: string[] = [];

  for (const attr of ATTR_NAMES) {
    const css = resolveAttr(attr.split(":").pop()!);
    if (css && attr.split(":").slice(0, -1).every((v) => /^(hover|focus|active|disabled|not-aria-[a-z-]+)$/.test(v))) {
      rules.push(`[${attr.replace(/[^a-zA-Z0-9_-]/g, (c) => "\\" + c)}]${attr.split(":").slice(0, -1)
           .map((v) => v.replace(/^not-aria-(.+)$/, ":not([aria-$1])").replace(/^[a-z]+$/, ":$&"))
           .join("")} {\n  ${css};\n}`); // escape titik dll.
    }
  }

  // Special: space-y-4 needs child combinator
  if (ATTR_NAMES.has("space-y-4")) {
    rules.push(`[space-y-4] > * + * {\n  margin-top: 1rem;\n}`);
  }

  // Keyframes
  if (ATTR_NAMES.has("animate-pulse")) {
    rules.push(`@keyframes pulse {\n  50% { opacity: 0.5; }\n}`);
  }

  // Responsive
  rules.push(`@media (min-width: 640px) {\n  [sm\\:p-6] { padding: 1.5rem; }\n}`);
  rules.push(`@media (min-width: 768px) {\n  [md\\:p-8] { padding: 2rem; }\n}`);

  const css = `/* Auto-generated from Svelte attributes */\n/* ${ATTR_NAMES.size} attributes ATTR_NAMES */\n\n${rules.join("\n\n")}\n`;
  const outDir = "static";
  const version = ''

  if (!existsSync(outDir))
    await mkdir(outDir, { recursive: true });

  await writeFile(join(outDir, `attwind${version}.css`), css, "utf-8");
  console.log(`✓ bundle.css generated (${ATTR_NAMES.size} attrs, ${rules.length} rules)`);
}

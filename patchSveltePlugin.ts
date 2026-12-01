import { readFileSync, writeFileSync } from "fs";
import { dirname, join, relative, resolve } from "path";

const file = join(process.cwd(), "node_modules/bun-plugin-svelte/src/index.ts");
const mergeModule = join(import.meta.dirname, "merge.ts");

const TARGET = "const sourceText = await Bun.file(path).text();";
const PATCHED = "const sourceText = await merge(await Bun.file(path).text(), path);";

const code = readFileSync(file, "utf-8");

if (!code.includes(PATCHED)) {
  if (!code.includes(TARGET)) throw new Error("patch bun-plugin-svelte: baris target tidak ditemukan");

  const specifier = relative(dirname(file), mergeModule).replace(/\\/g, "/");
  const importLine = `import merge from "${specifier}";\n`;

  writeFileSync(file, importLine + code.replace(TARGET, PATCHED));
  console.log("✓ bun-plugin-svelte patched");
}

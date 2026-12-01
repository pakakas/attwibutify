import { readFile } from "fs/promises";
import { existsSync } from "fs";

export default async function merge(source: string, path: string, collect?: Function): Promise<string> {
  const twPath = path.replace(/\.svelte$/, ".tw");
  if (!existsSync(twPath)) return source;

  const tw = await readFile(twPath, "utf-8");
  collect?.(tw);

  const twAttrs: Array<{ tag: string; attrs: Array<[string, string]> }> = [];
  await new HTMLRewriter()
    .on("*", {
      element(el) {
        twAttrs.push({
          tag: el.tagName.toLowerCase(),
          attrs: [...el.attributes] as Array<[string, string]>,
        });
      },
    })
    .transform(new Response(tw))
    .text();

  let idx = 0;
  return new HTMLRewriter()
    .on("*", {
      element(el) {
        const entry = twAttrs[idx];
        if (entry && entry.tag === el.tagName.toLowerCase()) {
          idx++;
          for (const [k, v] of entry.attrs) {
            if (!el.hasAttribute(k)) el.setAttribute(k, v);
          }
        }
      },
    })
    .transform(new Response(source))
    .text();
}

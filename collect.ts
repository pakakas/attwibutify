export default function collect(source: string, found: Set) {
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

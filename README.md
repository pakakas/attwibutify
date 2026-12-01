# attwibutify

A Bun/esbuild plugin that turns Svelte utility attributes into generated CSS.

Instead of placing utility names inside `class`, `attwibutify` discovers bare attributes in your `.svelte` files and generates a CSS file containing the corresponding rules.

```svelte
<div flex items-center p-4 rounded-lg>
  <span text-sm text-muted-foreground>Hello</span>
</div>
```

## Features

- Scans `src/**/*.svelte` files
- Supports layout, spacing, sizing, typography, color, border, shadow, positioning, and animation utilities
- Supports responsive variants such as `sm:p-6` and `md:p-8`
- Supports state variants such as `hover`, `focus`, `active`, and `disabled`
- Supports dynamic spacing and sizing values
- Generates `static/tw.css` automatically
- Detects ternary attributes passed through `{...attrs(...)}`

## Example

Given this component:

```svelte
<button flex items-center gap-2 px-4 py-2 rounded-md bg-primary>
  Save
</button>
```

The plugin generates CSS rules for the discovered attributes:

```css
[flex] {
  display: flex;
}

[items-center] {
  align-items: center;
}

[gap-2] {
  gap: 0.5rem;
}

[px-4] {
  padding-left: 1rem;
  padding-right: 1rem;
}
```

## Supported Utility Patterns

### Spacing

```text
p-4, px-2, py-2, pt-4, pr-1, pb-2, pl-3
m-4, mx-auto, my-2, mt-4, mr-2, mb-4, ml-3
gap-2
mt-neg4, px-neg2
```

### Sizing

```text
w-full, h-full, size-4, size-9
w-2, h-2, min-h-50px
w-85pct, max-w-42rem, min-h-20vh
```

### Typography

```text
text-xs, text-sm, text-base, text-lg, text-xl
text-2xl, text-3xl, text-4xl, text-5xl
font-medium, font-semibold, tracking-tight
whitespace-pre-wrap, text-center, capitalize
```

### Colors

```text
bg-primary, bg-muted, bg-background, bg-transparent
text-foreground, text-muted-foreground
text-muted-foreground-div85
border-border-40
```

The `-divN` convention represents an opacity-like color mix:

```text
text-muted-foreground-div85
```

becomes:

```css
color: color-mix(in oklab, var(--muted-foreground) 85%, transparent);
```

## Variants

Use variants before the utility name:

```text
hover:bg-primary
focus:ring-3
disabled:pointer-events-none
not-aria-selected:border-none
sm:p-6
md:p-8
```

Supported state prefixes include `hover`, `focus`, `active`, `disabled`, and `not-aria-*`.

## Generated Output

The plugin writes generated styles to:

```text
static/tw.css
```

At build startup, it:

1. Logs `attwibutify plugin: start`
2. Scans `src/**/*.svelte`
3. Collects bare utility attributes
4. Resolves each attribute to CSS declarations
5. Writes the generated stylesheet

The output may include:

- Attribute selectors
- Pseudo-class and attribute selectors
- Special `space-y-4` child rules
- The `pulse` keyframes animation
- Fixed `640px` and `768px` media queries

## Setup

Requirements:

- Bun
- A Bun build configured with the esbuild-compatible plugin API
- Svelte components inside the `src` directory

Place the plugin in a file that exports its configuration, for example:

```ts
import attwibutify from "./index.ts";

await Bun.build({
  entrypoints: ["src/main.ts"],
  outdir: "dist",
  plugins: [attwibutify],
});
```

Then load the generated stylesheet in your application:

```html
<link rel="stylesheet" href="/tw.css" />
```

## Attribute Collection

The plugin removes `<script>` and `<style>` blocks before scanning each Svelte component. It then finds HTML tags and collects bare attributes that do not contain `=`.

For example:

```svelte
<div flex px-4 rounded-lg></div>
```

adds `flex`, `px-4`, and `rounded-lg` to the generated stylesheet.

It also recognizes ternary attribute lists in spread expressions:

```svelte
<div {...attrs(active ? "bg-primary text-white" : "bg-muted text-foreground")}></div>
```

## Notes and Limitations

- Utility definitions are maintained in `ATTR_CSS` and resolver functions inside `index.ts`.
- Unknown attributes are ignored.
- Attribute values are not used for utility extraction.
- The plugin currently watches Svelte loads through the esbuild `onLoad` hook and regenerates CSS 200 ms after the latest Svelte file load.
- `scanSources()` is intended to scan `src`; it prints a warning when that directory does not exist.
- Responsive CSS currently contains fixed rules for `sm:p-6` and `md:p-8`.
- Output generation uses `Bun.Glob` and `Bun`, so it is intended for a Bun environment rather than Node.js alone.
- The generated CSS file is fixed to `static/tw.css`.

## Development

Run a Bun build that includes the plugin:

```bash
bun run build
```

Rebuild it after changing:

- `ATTR_CSS`
- `SPACING_SCALE`
- `SPACING_PREFIX`
- `resolveAttr()`
- `generateTWCSS()`

## License

No license has been specified in this repository yet.

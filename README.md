# attwibutify

A Bun/esbuild plugin that discovers bare utility attributes in Svelte components and generates CSS selectors for them.

```svelte
<div flex items-center p-4 rounded-lg>
  <span text-sm text-muted-foreground>Hello</span>
</div>
```

## Features

- Scans `src/**/*.svelte` files at build startup
- Collects bare utility attributes while excluding `<script>` and `<style>` blocks
- Detects utility lists in ternary, `attrsWhen`, and `attrsBy` spread expressions
- Supports layout, spacing, sizing, typography, colors, borders, shadows, positioning, and overflow utilities
- Supports numeric spacing/sizing, dynamic sizing units, negative spacing, and z-index values
- Supports `-divN` color-mix values
- Generates `static/attwibutify.css`
- Regenerates the stylesheet after `.svelte` files are loaded by esbuild

## Example

Given:

```svelte
<button flex items-center gap-2 px-4 py-2 rounded-md bg-primary>
  Save
</button>
```

The plugin generates selectors such as:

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

## Supported Utilities

### Layout and overflow

```text
flex, inline-flex, inline-block, flex-col, flex-1
items-center, items-start, items-end
justify-center, justify-between, justify-end
relative, absolute, fixed, sticky
inset-0, mt-auto, mx-auto, min-h-0
shrink-0, pointer-events-none
overflow-y-auto, overflow-visible
```

### Spacing

```text
p-4, px-2, py-2, pt-4, pr-1, pb-2, pl-3
m-4, mx-auto, my-2, mt-4, mr-2, mb-4, ml-3
gap-2, py-2-5
mt-neg4, px-neg2
```

Negative spacing uses the `neg` convention:

```text
mt-neg4  -> margin-top: -1rem
px-neg2  -> padding-left: -0.5rem; padding-right: -0.5rem
```

Numeric spacing values use `SPACING_SCALE` and fall back to `value * 0.25rem`.

### Sizing

```text
w-full, h-full, h-screen, w-2, h-2
size-full, size-4, size-9
min-h-50px, max-w-sm, max-w-2xl, max-w-5xl
w-85pct, max-w-42rem, min-h-20vh
```

Dynamic sizing supports `pct`, `px`, `rem`, `em`, `vh`, and `vw`:

```text
w-75pct
h-20rem
min-w-12px
max-h-80vh
```

Numeric width, height, min/max, and size values fall back to the spacing scale or `value * 0.25rem`.

### Typography

```text
text-xs, text-sm, text-base, text-lg, text-xl
text-2xl, text-3xl, text-4xl, text-5xl
font-medium, font-semibold, tracking-tight, leading-relaxed
whitespace-pre-wrap, text-center, text-pretty, capitalize
```

### Colors

```text
bg-background, bg-card, bg-popover, bg-primary, bg-muted, bg-transparent
bg-blue-500
text-foreground, text-card-foreground, text-primary-foreground
text-muted-foreground
border-border
```

Use `-divN` for opacity-like color mixes:

```text
text-muted-foreground-div85
bg-primary-div50
border-border-div40
```

For example:

```css
color: color-mix(in oklab, var(--muted-foreground) 85%, transparent);
```

### Borders and effects

```text
border, border-b, border-0, border-none
border-border, border-border-40
rounded, rounded-md, rounded-lg, rounded-xl, rounded-3xl, rounded-full
shadow-xs, ring-3
```

### Other utilities

```text
sr-only
translate-y-px
resize-none
animate-pulse
animate-spinner-fade
```

### Z-index

```text
z-10     -> z-index: 10
z-neg10  -> z-index: -10
```

## Variants

Utility names may be prefixed with supported state variants:

```text
hover:bg-primary
focus:ring-3
active:bg-muted
disabled:pointer-events-none
not-aria-selected:border-none
```

Supported prefixes are `hover`, `focus`, `active`, `disabled`, and `not-aria-*`. A `not-aria-*` prefix is converted to `:not([aria-*])`.

## Generated Output

The plugin writes generated styles to:

```text
static/attwibutify.css
```

At build startup it:

1. Logs `attwibutify plugin: start`
2. Scans `src/**/*.svelte`
3. Collects utility attributes
4. Resolves attributes to CSS declarations
5. Writes the generated stylesheet

The output may include:

- Attribute selectors
- State and `not-aria-*` selectors
- A `[space-y-4] > * + *` child rule
- The `pulse` keyframes animation
- Fixed responsive rules for `sm:p-6` and `md:p-8`

Responsive output is emitted as:

```css
@media (min-width: 640px) {
  [sm\:p-6] { padding: 1.5rem; }
}

@media (min-width: 768px) {
  [md\:p-8] { padding: 2rem; }
}
```

## Setup

Requirements:

- Bun
- An esbuild-compatible build API
- Svelte components inside `src`

Place the plugin in a file that exports its configuration:

```ts
import attwibutify from "./index.ts";

await Bun.build({
  entrypoints: ["src/main.ts"],
  outdir: "dist",
  plugins: [attwibutify],
});
```

Load the generated stylesheet from the build's public/static assets:

```html
<link rel="stylesheet" href="/attwibutify.css" />
```

## Attribute Collection

The plugin removes `<script>` and `<style>` blocks before scanning a Svelte component. It then finds HTML tags and collects bare attributes that do not contain `=`:

```svelte
<div flex px-4 rounded-lg></div>
```

It also recognizes utility lists in these spread expressions:

```svelte
<div {...attrs(active ? "bg-primary text-white" : "bg-muted text-foreground")}></div>
<div {...attrsWhen(active, "bg-primary text-primary-foreground")}></div>
<div {...attrsBy(state, { open: "block opacity-100", closed: "hidden opacity-0" })}></div>
```

Supported helpers are:

- `attrs(...)`
- `attrsWhen(...)`
- `attrsBy(...)`

## Notes and Limitations

- Utility definitions live in `ATTR_CSS`, `SPACING_SCALE`, `SPACING_PREFIX`, and `resolveAttr()` in `index.ts`
- Unknown attributes are ignored
- Attribute values are not used for utility extraction
- Bare attributes in `<script>` and `<style>` blocks are excluded
- The plugin watches Svelte loads through the esbuild `onLoad` hook and schedules CSS generation 200 ms after the latest load
- `scanSources()` scans `src` and warns when that directory does not exist
- The plugin always adds fixed `640px` and `768px` responsive media rules
- The implementation uses `Bun.Glob` and Bun APIs, so it is intended for a Bun environment
- The generated stylesheet is fixed to `static/attwibutify.css`

## Development

Run a Bun build that includes the plugin:

```bash
bun run build
```

Rebuild after changing:

- `ATTR_CSS`
- `SPACING_SCALE`
- `SPACING_PREFIX`
- `resolveAttr()`
- `generateTWCSS()`

## License

No license has been specified in this repository yet.

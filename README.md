# attwibutify

A Bun/esbuild plugin that turns bare Svelte utility attributes into generated CSS.

Instead of placing utility names inside `class`, `attwibutify` discovers attributes in `.svelte` files and creates CSS selectors for them.

```svelte
<div flex items-center p-4 rounded-lg>
  <span text-sm text-muted-foreground>Hello</span>
</div>
```

## Features

- Scans `src/**/*.svelte` files
- Supports layout, spacing, sizing, typography, colors, borders, shadows, positioning, and animation utilities
- Supports state variants such as `hover`, `focus`, `active`, `disabled`, and `not-aria-*`
- Supports dynamic spacing and sizing values
- Supports negative spacing and z-index values
- Supports color opacity-like mixes using `-divN`
- Detects utility attributes in ternary and helper-based spread expressions
- Generates `static/attwibutify.css` automatically

## Example

Given this component:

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

## Supported Utility Patterns

### Layout and positioning

```text
flex, inline-flex, inline-block, flex-col, flex-1
items-center, items-start, items-end
justify-center, justify-between, justify-end
relative, absolute, fixed, sticky, inset-0
mx-auto, mt-auto, size-full
```

### Spacing

```text
p-4, px-2, py-2, pt-4, pr-1, pb-2, pl-3
m-4, mx-auto, my-2, mt-4, mr-2, mb-4, ml-3
gap-2
mt-neg4, px-neg2
```

Negative spacing follows this convention:

```text
mt-neg4 -> margin-top: -1rem
px-neg2 -> padding-left: -0.5rem; padding-right: -0.5rem
```

### Sizing

```text
w-full, h-full, w-2, h-2, size-4, size-9
min-h-50px, max-w-sm, max-w-2xl, max-w-5xl
w-85pct, max-w-42rem, min-h-20vh
```

Dynamic sizing supports `pct`, `px`, `rem`, `em`, `vh`, and `vw` units:

```text
w-75pct
h-20rem
min-w-12px
max-h-80vh
```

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
text-foreground, text-card-foreground, text-primary-foreground
text-muted-foreground, border-border
```

The `-divN` convention represents an opacity-like color mix:

```text
text-muted-foreground-div85
bg-primary-div50
border-border-div40
```

```css
color: color-mix(in oklab, var(--muted-foreground) 85%, transparent);
```

### Z-index

```text
z-10   -> z-index: 10
z-neg10 -> z-index: -10
```

## Variants

Use variants before the utility name:

```text
hover:bg-primary
focus:ring-3
active:bg-muted
disabled:pointer-events-none
not-aria-selected:border-none
```

Supported state prefixes are `hover`, `focus`, `active`, `disabled`, and `not-aria-*`.

The plugin converts `not-aria-selected:border-none` into an attribute selector such as:

```css
:not([aria-selected])
```

## Generated Output

The plugin writes generated styles to:

```text
static/attwibutify.css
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
- The special `[space-y-4] > * + *` child rule
- The `pulse` keyframes animation
- Fixed `640px` and `768px` responsive rules

The responsive output currently includes:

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

Then load the generated stylesheet:

```html
<link rel="stylesheet" href="/attwibutify.css" />
```

## Attribute Collection

The plugin removes `<script>` and `<style>` blocks before scanning each Svelte component. It then finds HTML tags and collects bare attributes that do not contain `=`.

```svelte
<div flex px-4 rounded-lg></div>
```

adds `flex`, `px-4`, and `rounded-lg` to the generated stylesheet.

It also recognizes utility lists in spread expressions:

```svelte
<div {...attrs(active ? "bg-primary text-white" : "bg-muted text-foreground")}></div>
```

Supported spread helpers are:

- `attrs(...)`
- `attrsWhen(...)`
- `attrsBy(...)`

```svelte
<div {...attrsWhen(active, "bg-primary text-primary-foreground")}></div>
<div {...attrsBy(state, { open: "block opacity-100", closed: "hidden opacity-0" })}></div>
```

## Notes and Limitations

- Utility definitions are maintained in `ATTR_CSS`, `SPACING_SCALE`, `SPACING_PREFIX`, and `resolveAttr()` inside `index.ts`.
- Unknown attributes are ignored.
- Attribute values are not used for utility extraction.
- Bare attributes in `<script>` and `<style>` blocks are excluded.
- The plugin watches Svelte loads through the esbuild `onLoad` hook and regenerates CSS 200 ms after the latest Svelte file load.
- `scanSources()` scans `src`; it prints a warning when that directory does not exist.
- Responsive CSS currently contains fixed rules for `sm:p-6` and `md:p-8`.
- The implementation uses `Bun.Glob` and Bun APIs, so it is intended for a Bun environment.
- The generated stylesheet is fixed to `static/attwibutify.css`.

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

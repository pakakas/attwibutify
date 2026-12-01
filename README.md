# attwibutify

**attwibutify** is a small Bun/esbuild plugin that turns bare utility attributes in Svelte components into generated CSS.

```svelte
<div flex items-center gap-2 px-4 rounded-lg bg-primary>
  Save
</div>
```

Instead of maintaining a utility stylesheet by hand, the plugin scans `.svelte` files and emits matching attribute selectors into `static/attwibutify.css`.

## Installation

```bash
bun add attwibutify
```

For local development, you can also import `index.ts` directly from the repository.

## Usage

Register the plugin with an esbuild-compatible Bun build:

```ts
import attwibutify from "attwibutify";

await Bun.build({
  entrypoints: ["src/main.ts"],
  outdir: "dist",
  plugins: [attwibutify],
});
```

Serve or copy `static/attwibutify.css` and add it to your page:

```html
<link rel="stylesheet" href="/attwibutify.css" />
```

The generated stylesheet is written to `static/attwibutify.css` relative to the build working directory.

## How it works

At build startup, attwibutify:

1. scans `src/**/*.svelte`;
2. removes `<script>` and `<style>` blocks;
3. collects bare attributes from Svelte elements and utility strings in `attrsWhen(...)` and `attrsBy(...)` spread helpers;
4. resolves collected names into CSS declarations; and
5. writes `static/attwibutify.css`.

It also listens for Svelte files loaded through esbuild's `onLoad` hook and schedules another generation 200 ms after the latest load.

For example:

```svelte
<button flex items-center gap-2 px-4 py-2 rounded-md bg-primary>
  Save
</button>
```

produces attribute selectors such as:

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

[bg-primary] {
  background-color: var(--primary);
}
```

## Supported utility classes

### Layout

```text
flex, inline-flex, inline-block, flex-col, flex-1
items-center, items-start, items-end
justify-center, justify-between, justify-end
shrink-0, pointer-events-none, min-h-0, mt-auto
space-y-4
```

### Positioning and overflow

```text
absolute, relative, fixed, sticky, inset-0
mx-auto
overflow-y-auto, overflow-visible
```

### Spacing

```text
p-N, px-N, py-N, pt-N, pr-N, pb-N, pl-N
m-N, mx-N, my-N, mt-N, mr-N, mb-N, ml-N, gap-N
```

Common values use the Tailwind-style spacing scale:

```text
p-4   -> padding: 1rem
px-2  -> padding-left: 0.5rem; padding-right: 0.5rem
mt-8  -> margin-top: 2rem
gap-3 -> gap: 0.75rem
```

Other numeric values fall back to `value * 0.25rem`.

### Negative spacing

Use the `neg` suffix convention:

```text
mt-neg4  -> margin-top: -1rem
px-neg2  -> padding-left: -0.5rem; padding-right: -0.5rem
```

### Sizing

```text
w-full, h-full, h-screen
w-2, h-2, size-full, size-N
min-w-N, max-w-N, min-h-N, max-h-N
max-w-sm, max-w-2xl, max-w-5xl
```

Dynamic units are supported for width and height utilities with these suffixes:

```text
pct, px, rem, em, vh, vw
```

Examples:

```text
w-75pct     -> width: 75%
h-20rem     -> height: 20rem
min-w-12px  -> min-width: 12px
max-h-80vh  -> max-height: 80vh
min-h-50px  -> min-height: 50px
```

### Typography

```text
text-xs, text-sm, text-base, text-lg, text-xl
text-2xl, text-3xl, text-4xl, text-5xl
font-medium, font-semibold, tracking-tight
leading-relaxed, whitespace-pre-wrap
text-center, text-pretty, capitalize
```

### Colors

```text
bg-background, bg-card, bg-popover, bg-primary, bg-muted
bg-transparent, bg-blue-500
text-foreground, text-card-foreground
text-primary-foreground, text-muted-foreground
border-border
```

#### Color opacity

Use `-divN` to generate an `oklab` color-mix declaration:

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

The following state variants are supported:

```text
hover:bg-primary
focus:ring-3
active:bg-muted
disabled:pointer-events-none
not-aria-selected:border-none
```

A `not-aria-*` prefix becomes `:not([aria-*])`. For example:

```css
[not-aria-selected\\:border-none]:not([aria-selected]) {
  border: none;
}
```

## Attribute collection helpers

Bare attributes are collected from ordinary Svelte markup:

```svelte
<div flex px-4 rounded-lg></div>
```

The plugin also scans utility strings in these spread helper calls:

```svelte
<div {...attrsWhen(active, "bg-primary text-primary-foreground")}></div>

<div {...attrsBy(state, {
  open: "block opacity-100",
  closed: "hidden opacity-0"
})}></div>
```

Supported spread helpers:

- `attrsWhen(...)`
- `attrsBy(...)`

There is no `attrs(...)` helper in `index.ts`. `<script>` and `<style>` blocks are removed before template scanning.

## Generated CSS

The generated stylesheet includes:

- a header describing the build;
- attribute selectors for resolved utilities;
- supported state and `not-aria-*` selectors;
- a `[space-y-4] > * + *` child rule;
- a `pulse` keyframes rule when `animate-pulse` is found; and
- fixed responsive rules for `sm:p-6` and `md:p-8`.

Responsive rules are emitted as:

```css
@media (min-width: 640px) {
  [sm\\:p-6] { padding: 1.5rem; }
}

@media (min-width: 768px) {
  [md\\:p-8] { padding: 2rem; }
}
```

## Requirements and limitations

- Requires Bun and an esbuild-compatible build API.
- Uses `Bun.Glob`, so the plugin is intended for a Bun environment.
- Sources are scanned from `src` relative to the process working directory.
- Unknown attributes are ignored.
- Attribute values are not used for utility extraction.
- Attribute values inside ordinary markup are not collected.
- Responsive support is currently fixed to `640px` and `768px` breakpoints.
- Utility definitions live in `ATTR_CSS`, `SPACING_SCALE`, `SPACING_PREFIX`, and `resolveAttr()` in `index.ts`.

## Development

Run the project build with the plugin enabled:

```bash
bun run build
```

After changing utility behavior, rebuild and inspect:

- `static/attwibutify.css`
- `ATTR_CSS`
- `SPACING_SCALE`
- `SPACING_PREFIX`
- `resolveAttr()`
- `generateTWCSS()`

## License

Licensed under the [MIT License](LICENSE). Copyright (c) 2026 pakakas.

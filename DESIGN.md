# Attwibutify Design

## `.svelte` + `.tw` Separation
- `.svelte` contains the HTML structure and logic (`<script>`, `{#if}`, `{#each}`, and so on).
- `.tw` contains the tag structure and attributify styling attributes (`flex`, `p-2`, `rounded-full`, and others).
- Merging happens during `onLoad` using `Bun.HTMLRewriter`, in document order.

## Optional `.tw` Files
- `.tw` is optional. If a `.svelte` file is simple, it can be used without a corresponding `.tw` file.
- When a `.tw` file exists, `Attwibutify` merges its attributes into the matching elements in the `.svelte` file.
- If no `.tw` file is provided, the `.svelte` file is left unchanged.

## Optional Control Prefixes in `.tw`
- To clarify `{#if}` / `{:else}` branches in `.tw`, an optional control prefix may be written without a closing `{/if}`:
  ```html
  {#if isAssistant}
          <div items-start>
  {:else} <div items-end>
  ```
- Control prefixes are optional and do not cause errors because `HTMLRewriter` only traverses HTML element tags and ignores normal text.

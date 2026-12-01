# Attwibutify Design

## `.tw` + `.svelte` Separation
- `.svelte`: struktur HTML + logic (`<script>`, `{#if}`, `{#each}`).
- `.tw`: struktur tag + atribut styling attributify (`flex`, `p-2`, `rounded-full`, dll.).
- Merge dilakukan saat `onLoad` menggunakan `Bun.HTMLRewriter` secara berurutan (document order).

## Optional Control Prefix di `.tw`
- Untuk memperjelas cabang `{#if}` / `{:else}` di `.tw`, boleh menulis prefix opsional tanpa perlu `{/if}`:
  ```html
  {#if isAssistant} <div items-start>
  {:else} <div items-end>
  ```
- Prefix tersebut bersifat opsional dan tidak menyebabkan error karena `HTMLRewriter` hanya men-traverse elemen tag HTML dan mengabaikan teks biasa.

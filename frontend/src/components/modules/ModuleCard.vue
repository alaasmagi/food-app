<script setup lang="ts">
/** Figma "Module / …" frame: titled card with an optional mono meta label on the right. */
defineProps<{ title: string; meta?: string }>()
</script>

<template>
  <section class="module">
    <header class="module__head">
      <h2 class="module__title">{{ title }}</h2>
      <span v-if="meta" class="module__meta">{{ meta }}</span>
    </header>
    <slot />
  </section>
</template>

<style scoped>
.module { display: flex; flex-direction: column; gap: 14px; padding: var(--space-5); background: var(--color-bg-surface); border: var(--border-thin) solid var(--color-border-subtle); border-radius: var(--radius-xl); }
.module__head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }
.module__title { margin: 0; font-family: var(--font-body); font-size: 16px; line-height: normal; font-weight: var(--weight-semibold); color: var(--color-text-primary); }
.module__meta { font-family: var(--font-mono); font-size: 11px; line-height: normal; font-weight: var(--weight-medium); letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-text-muted); white-space: nowrap; }
</style>

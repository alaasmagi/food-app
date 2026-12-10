<script setup lang="ts">
/** Figma v2 page "Title block": mono eyebrow above the display title. */
defineProps<{ eyebrow: string }>()
</script>

<template>
  <div class="page-title">
    <p class="page-title__eyebrow">{{ eyebrow }}</p>
    <h1 class="page-title__title"><slot /></h1>
  </div>
</template>

<style scoped>
.page-title { display: flex; flex-direction: column; gap: var(--space-2); min-width: 0; }
.page-title__eyebrow { margin: 0; font-family: var(--font-mono); font-size: 13px; line-height: normal; font-weight: var(--weight-medium); letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-accent-text); }
.page-title__title { margin: 0; font-family: var(--font-display); font-size: 56px; line-height: 1.05; font-weight: var(--weight-bold); letter-spacing: -0.03em; color: var(--color-text-primary); }
@media (max-width: 959px) {
  .page-title__title { font-size: 40px; }
}
</style>

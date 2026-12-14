<script setup lang="ts">
// Prop contract ported from the design system's Skeleton.tsx. Decorative: the surrounding pattern announces loading.
withDefaults(
  defineProps<{
    shape?: 'line' | 'heading' | 'circle' | 'block' | 'button' | 'badge'
    width?: number | string
    height?: number | string
  }>(),
  {
    shape: 'line',
  },
)

function size(value: number | string | undefined): string | undefined {
  return typeof value === 'number' ? `${value}px` : value
}
</script>

<template>
  <span aria-hidden="true" class="ds-skeleton" :class="`ds-skeleton--${shape}`" :style="{ width: size(width), height: size(height) }" />
</template>

<style scoped>
@keyframes ds-shimmer { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
.ds-skeleton { position: relative; display: block; flex-shrink: 0; max-width: 100%; overflow: hidden; background: var(--color-skeleton-base); border-radius: var(--radius-full); }
.ds-skeleton::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, var(--color-skeleton-highlight), transparent); transform: translateX(-100%); animation: ds-shimmer 1.5s var(--ease-standard) infinite; }
@media (prefers-reduced-motion: reduce) { .ds-skeleton::after { display: none; } }
.ds-skeleton--line { width: 100%; height: 12px; }
.ds-skeleton--heading { width: 200px; height: 20px; }
.ds-skeleton--circle { width: 40px; height: 40px; }
.ds-skeleton--block { width: 100%; height: 120px; border-radius: var(--radius-md); }
.ds-skeleton--button { width: 120px; height: 44px; border-radius: var(--radius-md); }
.ds-skeleton--badge { width: 64px; height: 20px; }
</style>

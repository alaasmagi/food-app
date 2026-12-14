<script setup lang="ts">
import Skeleton from './Skeleton.vue'

// Ported from the design system's SkeletonPattern (Skeleton.tsx); only the pattern this app uses.
withDefaults(defineProps<{ pattern: 'restaurant-card'; label?: string }>(), { label: 'Loading…' })
</script>

<template>
  <div role="status" aria-busy="true" class="ds-skeleton-pattern" :class="`ds-skeleton-pattern--${pattern}`">
    <span class="visually-hidden">{{ label }}</span>
    <span class="ds-skeleton-pattern__head">
      <Skeleton shape="heading" :width="160" />
      <Skeleton :width="56" />
      <Skeleton :width="88" class="ds-skeleton-pattern__push" />
      <span class="ds-skeleton-pattern__row">
        <Skeleton shape="circle" :width="24" :height="24" />
        <Skeleton shape="circle" :width="24" :height="24" />
      </span>
    </span>
    <Skeleton :width="96" :height="10" />
    <span class="ds-skeleton-pattern__offer"><Skeleton :width="300" /><Skeleton :width="64" /></span>
    <span class="ds-skeleton-pattern__offer"><Skeleton :width="220" /><Skeleton :width="64" /></span>
    <Skeleton :width="260" :height="10" />
  </div>
</template>

<style scoped>
.ds-skeleton-pattern { display: flex; flex-direction: column; min-width: 0; }
.ds-skeleton-pattern--restaurant-card { gap: var(--space-4); padding: var(--space-6); background: var(--color-bg-surface); border: var(--border-thin) solid var(--color-border-subtle); border-radius: var(--radius-lg); }
/* Figma draws the head row 100px tall. */
.ds-skeleton-pattern__head { display: flex; align-items: center; gap: var(--space-3); min-height: 100px; }
.ds-skeleton-pattern__push { margin-left: auto; }
.ds-skeleton-pattern__row { display: flex; gap: var(--space-3); }
.ds-skeleton-pattern__offer { display: flex; justify-content: space-between; gap: var(--space-3); }
</style>

<script setup lang="ts">
import mark from '../../assets/brand/mark.svg'

/** Figma "FoodRoulette / Logo lockup": wheel mark + wordmark. `sm` is the sidebar scale, `md` the base size. */
withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'md' })
</script>

<template>
  <span class="lockup" :class="`lockup--${size}`">
    <img :src="mark" alt="" class="lockup__mark" />
    <span class="lockup__word">Food<span class="lockup__accent">Roulette</span></span>
  </span>
</template>

<style scoped>
.lockup { display: inline-flex; align-items: center; gap: 12px; }
.lockup__mark { flex-shrink: 0; width: 36px; height: 36px; }
.lockup__word { font-family: var(--font-display); font-size: 24px; line-height: normal; font-weight: var(--weight-medium); letter-spacing: -0.02em; color: var(--color-text-primary); white-space: nowrap; }
/* "Roulette" is always roulette/400, in both themes. */
.lockup__accent { color: var(--roulette-400); }
.lockup--sm { gap: 9.36px; }
.lockup--sm .lockup__mark { width: 28.08px; height: 28.08px; }
.lockup--sm .lockup__word { font-size: 18.72px; }
</style>

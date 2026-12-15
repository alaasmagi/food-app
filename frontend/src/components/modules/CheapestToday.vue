<script setup lang="ts">
import ModuleCard from './ModuleCard.vue'
import { formatDistance } from '../../utils/distance'
import type { TodayStats } from '../../utils/todayStats'

/** Figma "Module / Cheapest today": the lowest-priced offers, the cheapest one ranked in accent. */
defineProps<{ stats: TodayStats }>()
</script>

<template>
  <ModuleCard title="Cheapest today" :meta="`${stats.cheapest.length} of ${stats.offerCount}`">
    <ol class="cheapest">
      <li v-for="(item, index) in stats.cheapest" :key="`${item.restaurant.id}-${index}`" class="cheapest__row" :class="{ 'cheapest__row--top': index === 0 }">
        <span class="cheapest__rank">{{ index + 1 }}</span>
        <span class="cheapest__text">
          <span class="cheapest__offer">{{ item.offer.offerText }}</span>
          <span class="cheapest__where">{{ item.restaurant.name }}<template v-if="item.meters != null"> · {{ formatDistance(item.meters) }}</template></span>
        </span>
        <span class="cheapest__price">{{ item.offer.offerPrice }}</span>
      </li>
    </ol>
  </ModuleCard>
</template>

<style scoped>
.cheapest { display: flex; flex-direction: column; gap: 14px; margin: 0; padding: 0; list-style: none; }
.cheapest__row { display: flex; align-items: center; gap: var(--space-3); }
.cheapest__row + .cheapest__row { padding-top: 14px; border-top: var(--border-thin) solid var(--color-border-subtle); }
.cheapest__rank { display: inline-flex; flex-shrink: 0; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: var(--radius-full); background: var(--color-bg-sunken); color: var(--color-text-secondary); font-family: var(--font-mono); font-size: 12px; font-weight: var(--weight-medium); }
.cheapest__row--top .cheapest__rank { background: var(--color-accent-solid); color: var(--color-text-on-accent); }
.cheapest__text { display: flex; flex: 1; flex-direction: column; gap: var(--space-0-5); min-width: 0; }
.cheapest__offer { font-size: 14px; line-height: normal; font-weight: var(--weight-medium); color: var(--color-text-primary); }
.cheapest__where { font-size: 12px; line-height: normal; color: var(--color-text-muted); }
.cheapest__price { flex-shrink: 0; font-family: var(--font-mono); font-size: 13px; font-weight: var(--weight-medium); color: var(--color-text-primary); white-space: nowrap; }
.cheapest__row--top .cheapest__price { color: var(--color-accent-text); }
</style>

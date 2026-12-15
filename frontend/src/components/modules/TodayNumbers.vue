<script setup lang="ts">
import { formatDistance } from '../../utils/distance'
import { formatEuro, type LunchWindow, type TodayStats } from '../../utils/todayStats'

/** Figma "Module / Today in numbers": four tiles; a tile without data is left out. */
defineProps<{ stats: TodayStats; lunch: LunchWindow | null }>()
</script>

<template>
  <div class="numbers">
    <div class="numbers__tile">
      <span class="numbers__label">Offers today</span>
      <span class="numbers__value">{{ stats.offerCount }}</span>
    </div>
    <div v-if="stats.averagePrice != null" class="numbers__tile">
      <span class="numbers__label">Avg lunch</span>
      <span class="numbers__value">{{ formatEuro(stats.averagePrice) }}</span>
    </div>
    <div v-if="stats.nearest" class="numbers__tile">
      <span class="numbers__label">Nearest</span>
      <span class="numbers__value">{{ formatDistance(stats.nearest.meters) }}</span>
      <span class="numbers__note">{{ stats.nearest.restaurant.name }}</span>
    </div>
    <div v-if="lunch" class="numbers__tile numbers__tile--accent">
      <span class="numbers__label">Left to {{ lunch.endLabel }}</span>
      <span class="numbers__value numbers__value--accent">{{ lunch.remainingLabel }}</span>
      <span class="numbers__note">Lunch window open</span>
      <span class="numbers__progress" role="progressbar" :aria-valuenow="Math.round(lunch.progress * 100)" aria-valuemin="0" aria-valuemax="100" aria-label="Lunch window elapsed">
        <span class="numbers__fill" :style="{ width: `${lunch.progress * 100}%` }" />
      </span>
    </div>
  </div>
</template>

<style scoped>
.numbers { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }
.numbers__tile { display: flex; flex-direction: column; gap: var(--space-1-5); min-width: 0; padding: var(--space-4); background: var(--color-bg-surface); border: var(--border-thin) solid var(--color-border-subtle); border-radius: 18px; }
.numbers__tile--accent { background: var(--color-accent-subtle); border-color: var(--color-accent-border); }
.numbers__label { font-family: var(--font-mono); font-size: 10px; line-height: normal; font-weight: var(--weight-medium); letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-text-muted); white-space: nowrap; }
.numbers__value { font-family: var(--font-mono); font-size: 26px; line-height: normal; font-weight: var(--weight-medium); letter-spacing: -0.02em; color: var(--color-text-primary); white-space: nowrap; }
.numbers__value--accent { color: var(--color-accent-text); }
.numbers__note { overflow: hidden; text-overflow: ellipsis; font-family: var(--font-body); font-size: 12px; line-height: normal; color: var(--color-text-secondary); white-space: nowrap; }
.numbers__progress { display: flex; height: 6px; overflow: hidden; border-radius: var(--radius-full); background: var(--color-accent-border); }
.numbers__fill { height: 100%; border-radius: var(--radius-full); background: var(--color-accent-solid); }
</style>

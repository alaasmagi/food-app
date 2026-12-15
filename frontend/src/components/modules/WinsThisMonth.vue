<script setup lang="ts">
import { computed, onMounted } from 'vue'
import ModuleCard from './ModuleCard.vue'
import { useWheelSpinsStore } from '../../stores/wheelSpins'
import { winsThisMonth } from '../../utils/spinStats'

/** Figma "Module / Wins this month": the top five winners of one wheel this month, bars relative to the leader. */
const props = defineProps<{ wheelName?: string | null }>()
const spins = useWheelSpinsStore()

onMounted(() => {
  spins.loadSpins().catch(() => {})
})

const wins = computed(() => {
  const name = props.wheelName ?? spins.latestWheelName
  return name ? winsThisMonth(spins.list, name) : { total: 0, ranked: [] }
})
const top = computed(() => wins.value.ranked.slice(0, 5))
</script>

<template>
  <ModuleCard v-if="top.length" title="Wins this month" :meta="`${wins.total} ${wins.total === 1 ? 'spin' : 'spins'}`">
    <ol class="wins">
      <li v-for="(row, index) in top" :key="row.restaurantName" class="wins__bar" :class="{ 'wins__bar--leader': index === 0 }">
        <span class="wins__label">
          <span class="wins__name">{{ row.restaurantName }}</span>
          <span class="wins__count">{{ row.wins }}</span>
        </span>
        <span class="wins__track">
          <span class="wins__fill" :style="{ width: `${(row.wins / top[0].wins) * 100}%` }" />
        </span>
      </li>
    </ol>
  </ModuleCard>
</template>

<style scoped>
.wins { display: flex; flex-direction: column; gap: 14px; margin: 0; padding: 0; list-style: none; }
.wins__bar { display: flex; flex-direction: column; gap: var(--space-1-5); }
.wins__label { display: flex; justify-content: space-between; gap: var(--space-2); }
.wins__name { font-size: 13px; line-height: normal; color: var(--color-text-primary); }
.wins__count { font-family: var(--font-mono); font-size: 12px; line-height: normal; font-weight: var(--weight-medium); color: var(--color-text-secondary); }
.wins__track { display: flex; height: 10px; overflow: hidden; border-radius: var(--radius-full); background: var(--color-bg-sunken); }
.wins__fill { height: 100%; border-radius: var(--radius-full); background: var(--color-accent-border); }
.wins__bar--leader .wins__name { font-weight: var(--weight-semibold); }
.wins__bar--leader .wins__fill { background: var(--color-accent-solid); }
</style>

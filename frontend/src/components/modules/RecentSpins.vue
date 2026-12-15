<script setup lang="ts">
import { computed, onMounted } from 'vue'
import ModuleCard from './ModuleCard.vue'
import { useWheelSpinsStore } from '../../stores/wheelSpins'
import { spinDayLabel } from '../../utils/spinStats'

/** Figma "Module / Recent spins": the last spins of one wheel (default: the one spun last), newest highlighted. */
const props = defineProps<{ wheelName?: string | null }>()
const spins = useWheelSpinsStore()

onMounted(() => {
  spins.loadSpins().catch(() => {})
})

const wheelName = computed(() => props.wheelName ?? spins.latestWheelName)
const recent = computed(() => spins.list.filter((s) => s.wheelName === wheelName.value).slice(0, 5))
</script>

<template>
  <ModuleCard v-if="recent.length" title="Recent spins" :meta="wheelName ?? undefined">
    <ol class="recent">
      <li v-for="(spin, index) in recent" :key="spin.id" class="recent__row" :class="{ 'recent__row--latest': index === 0 }">
        <span class="recent__day">{{ spinDayLabel(spin.spunAtUtc) }}</span>
        <span class="recent__dot" aria-hidden="true" />
        <span class="recent__name">{{ spin.restaurantName }}</span>
        <span v-if="spin.offerPrice" class="recent__price">{{ spin.offerPrice }}</span>
      </li>
    </ol>
  </ModuleCard>
</template>

<style scoped>
.recent { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }
.recent__row { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) 0; }
.recent__day { flex-shrink: 0; font-family: var(--font-mono); font-size: 11px; line-height: normal; font-weight: var(--weight-medium); letter-spacing: 0.04em; color: var(--color-text-muted); white-space: nowrap; }
.recent__dot { flex-shrink: 0; width: 10px; height: 10px; border-radius: var(--radius-full); background: var(--color-border-strong); }
.recent__name { flex: 1; min-width: 0; font-size: 14px; line-height: normal; color: var(--color-text-primary); }
.recent__price { flex-shrink: 0; font-family: var(--font-mono); font-size: 12px; line-height: normal; color: var(--color-text-secondary); white-space: nowrap; }
.recent__row--latest .recent__day { color: var(--color-accent-text); }
.recent__row--latest .recent__dot { background: var(--color-accent-solid); }
.recent__row--latest .recent__name { font-weight: var(--weight-semibold); }
</style>

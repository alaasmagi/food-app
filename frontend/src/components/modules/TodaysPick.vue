<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from '../design-system/forms/Button.vue'
import WheelSpinner from '../wheel/WheelSpinner.vue'
import mark from '../../assets/brand/mark.svg'
import { useWheelSpinsStore } from '../../stores/wheelSpins'
import { useWheelsStore } from '../../stores/wheels'
import { useEnvironmentsStore } from '../../stores/environments'
import { useRestaurantsStore } from '../../stores/restaurants'
import { hasCoordinates } from '../restaurant/mapMarkers'
import { distanceMeters, formatDistance } from '../../utils/distance'
import { todaysPick } from '../../utils/spinStats'
import type { Origin } from '../../composables/useTodayStats'

/** Figma "Module / Today's pick": today's latest spin result on a dark card in both themes. */
const props = defineProps<{ origin?: Origin | null }>()

const spins = useWheelSpinsStore()
const wheels = useWheelsStore()
const environments = useEnvironmentsStore()
const restaurants = useRestaurantsStore()
const router = useRouter() as ReturnType<typeof useRouter> | undefined

onMounted(() => {
  Promise.all([spins.loadSpins(), wheels.loadWheels(), restaurants.loadRestaurants()]).catch(() => {})
})

const pick = computed(() => todaysPick(spins.list))
// Spins keep only the wheel's name, so the wheel (saved, or a place spun as one) is found by name.
const wheel = computed(() => wheels.list.find((w) => w.name === pick.value?.wheelName) ?? null)
const place = computed(() => environments.list.find((e) => e.name === pick.value?.wheelName) ?? null)
const wheelNames = computed(() => {
  if (wheel.value) return wheel.value.restaurantNames
  const members = place.value ? environments.membershipByEnv[place.value.id] : null
  return members ? restaurants.list.filter((r) => members[r.id]).map((r) => r.name) : []
})
const restaurant = computed(() => restaurants.list.find((r) => r.name === pick.value?.restaurantName) ?? null)
const detail = computed(() => {
  const r = restaurant.value
  const o = props.origin
  const distance = o && r && hasCoordinates(r) ? formatDistance(distanceMeters(o.lat, o.lon, r.latitude, r.longitude)) : null
  return [pick.value?.offerPrice, distance].filter(Boolean).join(' · ')
})
const directionsUrl = computed(() => {
  const r = restaurant.value
  return r && hasCoordinates(r)
    ? `https://www.google.com/maps/dir/?api=1&destination=${r.latitude},${r.longitude}`
    : null
})

function openDirections(): void {
  if (directionsUrl.value) window.open(directionsUrl.value, '_blank', 'noopener')
}

function spinAgain(): void {
  if (wheel.value) router?.push({ name: 'wheel', query: { wheel: wheel.value.id } })
  else if (place.value) router?.push({ name: 'wheel', query: { place: place.value.id } })
  else router?.push({ name: 'wheel' })
}
</script>

<template>
  <section v-if="pick" class="pick" aria-label="Today's pick">
    <img :src="mark" alt="" class="pick__watermark" />
    <div class="pick__top">
      <div v-if="wheelNames.length >= 2" class="pick__wheel">
        <WheelSpinner :names="wheelNames" :land-on="pick.restaurantName" hide-controls />
      </div>
      <div class="pick__text">
        <span class="pick__kicker">Today's pick</span>
        <h2 class="pick__name">{{ pick.restaurantName }}</h2>
        <p class="pick__offer">
          <span v-if="pick.offerText">{{ pick.offerText }}</span>
          <span v-if="detail">{{ detail }}</span>
        </p>
      </div>
    </div>
    <div class="pick__actions">
      <Button variant="primary" icon="refresh" full-width @click="spinAgain">Spin again</Button>
      <Button v-if="directionsUrl" variant="secondary" full-width @click="openDirections">Directions</Button>
    </div>
  </section>
</template>

<style scoped>
/* Always the dark theme's tokens (like the desktop sidebar); the mini wheel keeps the light segment shades. */
.pick {
  --color-bg-surface: var(--neutral-900);
  --color-bg-hover: rgb(255 255 255 / 0.06);
  --color-border-strong: var(--neutral-600);
  --color-text-primary: var(--neutral-50);
  --color-text-on-accent: var(--neutral-950);
  --color-accent-solid: var(--roulette-400);
  --color-accent-solid-hover: var(--roulette-300);
  --color-focus-ring: var(--roulette-400);
  --color-bg-canvas: var(--neutral-50);
  --wheel-segment-a: var(--roulette-100);
  --wheel-segment-b: var(--roulette-200);
  --wheel-label: var(--neutral-950);
  --wheel-label-opacity: 0.8;
  position: relative; display: flex; flex-direction: column; gap: var(--space-4); overflow: hidden; padding: var(--space-6); background: var(--color-bg-surface); border-radius: 24px;
}
:root[data-theme='dark'] .pick { border: var(--border-thin) solid var(--neutral-700); }
.pick__watermark { position: absolute; top: -189px; left: 129px; width: 420px; height: 420px; opacity: 0.08; pointer-events: none; }
.pick__top { position: relative; display: flex; align-items: center; gap: var(--space-4); }
.pick__wheel { flex-shrink: 0; width: 120px; }
.pick__wheel :deep(.spinner__pointer) { border-left-width: 4.5px; border-right-width: 4.5px; border-top-width: 8.25px; border-top-color: var(--neutral-50); }
.pick__wheel :deep(.spinner__wheel-wrap) { padding-top: 5px; }
.pick__text { display: flex; flex: 1; flex-direction: column; gap: var(--space-1-5); min-width: 0; }
.pick__kicker { font-family: var(--font-mono); font-size: 11px; line-height: normal; font-weight: var(--weight-medium); letter-spacing: 0.08em; text-transform: uppercase; color: var(--roulette-400); }
.pick__name { margin: 0; font-family: var(--font-display); font-size: 22px; line-height: 1.1; font-weight: var(--weight-bold); letter-spacing: -0.02em; color: var(--neutral-100); }
.pick__offer { display: flex; flex-direction: column; margin: 0; font-family: var(--font-mono); font-size: 11px; line-height: 1.5; letter-spacing: 0.04em; text-transform: uppercase; color: var(--neutral-400); }
.pick__actions { position: relative; display: flex; gap: var(--space-2); }
</style>

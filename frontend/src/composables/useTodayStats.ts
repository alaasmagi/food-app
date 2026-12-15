import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { useRestaurantsStore } from '../stores/restaurants'
import { hasCoordinates } from '../components/restaurant/mapMarkers'
import { distanceMeters } from '../utils/distance'
import { computeTodayStats, lunchWindow, type RestaurantToday } from '../utils/todayStats'
import type { Restaurant } from '../types/restaurant'

export interface Origin {
  lat: number
  lon: number
}

// Offers are fetched per restaurant; capped so a rail never fires more requests than one list page.
export const TODAY_OFFERS_LIMIT = 20
const TICK_MS = 30_000

/** "Today in numbers" + "Cheapest today" over `restaurants`, measured from `origin`. */
export function useTodayStats(restaurants: Ref<Restaurant[]>, origin: Ref<Origin | null>) {
  const store = useRestaurantsStore()

  watch(
    restaurants,
    (list) => {
      list.filter((r) => r.hasOffers).slice(0, TODAY_OFFERS_LIMIT).forEach((r) => store.loadOffers(r.id))
    },
    { immediate: true },
  )

  const items = computed<RestaurantToday[]>(() =>
    restaurants.value.flatMap((restaurant) => {
      const entry = store.offersFor(restaurant.id)
      if (!entry?.loaded) return []
      const o = origin.value
      const meters = o && hasCoordinates(restaurant)
        ? distanceMeters(o.lat, o.lon, restaurant.latitude, restaurant.longitude)
        : null
      return [{ restaurant, offers: entry.offers, meters }]
    }),
  )
  const stats = computed(() => computeTodayStats(items.value))

  const now = ref(new Date())
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => (timer = setInterval(() => (now.value = new Date()), TICK_MS)))
  onBeforeUnmount(() => clearInterval(timer))

  // The countdown follows the nearest restaurant serving today; without an origin, the window that closes first.
  const lunch = computed(() => {
    const open = items.value
      .filter((i) => i.offers.length)
      .map((i) => ({ ...i, window: lunchWindow(i.restaurant.offerTimeText, now.value) }))
      .filter((i) => i.window)
    if (!open.length) return null
    const byDistance = open.filter((i) => i.meters != null).sort((a, b) => a.meters! - b.meters!)
    const pick = byDistance[0] ?? [...open].sort((a, b) => a.window!.endLabel.localeCompare(b.window!.endLabel))[0]
    return pick.window
  })

  return { stats, lunch }
}

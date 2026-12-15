import { computed, onMounted } from 'vue'
import { useRestaurantsStore } from '../stores/restaurants'
import { useEnvironmentsStore } from '../stores/environments'
import type { Origin } from './useTodayStats'

/**
 * Restaurants the side modules describe outside the dashboard: the selected place's, else every
 * place's; measured from that place's location, else the first place that has one.
 */
export function usePlaceScope() {
  const restaurants = useRestaurantsStore()
  const environments = useEnvironmentsStore()

  onMounted(() => {
    Promise.all([environments.loadEnvironments(), environments.loadMembership(), restaurants.loadRestaurants()]).catch(() => {})
  })

  const scoped = computed(() => {
    const envId = environments.selectedEnvironmentId
    const sets = envId
      ? [environments.membershipByEnv[envId] ?? {}]
      : Object.values(environments.membershipByEnv)
    return restaurants.list.filter((r) => sets.some((members) => Boolean(members[r.id])))
  })

  const origin = computed<Origin | null>(() => {
    const envId = environments.selectedEnvironmentId
    const located = environments.list.filter((e) => e.autoFillLatitude != null && e.autoFillLongitude != null)
    const env = located.find((e) => e.id === envId) ?? (envId ? null : located[0])
    return env ? { lat: env.autoFillLatitude!, lon: env.autoFillLongitude! } : null
  })

  return { restaurants: scoped, origin }
}

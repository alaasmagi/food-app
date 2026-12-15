import { describe, it, expect, beforeEach } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { usePlaceScope } from './usePlaceScope'
import { useEnvironmentsStore } from '../stores/environments'
import { useRestaurantsStore } from '../stores/restaurants'
import type { Restaurant } from '../types/restaurant'
import type { DiningEnvironment } from '../types/environment'

const r = (id: string) => ({ id, name: id }) as Restaurant
const env = (id: string, lat: number | null) =>
  ({ id, name: id, autoFillLatitude: lat, autoFillLongitude: lat == null ? null : 24.7 }) as DiningEnvironment

function scope() {
  let result!: ReturnType<typeof usePlaceScope>
  // Not mounted onto a page; the stores are seeded directly, so loads are no-ops here.
  mount(defineComponent({ setup() { result = usePlaceScope(); return () => h('div') } }))
  return result
}

describe('usePlaceScope', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const restaurants = useRestaurantsStore()
    restaurants.list = [r('a'), r('b'), r('c')]
    restaurants.listLoaded = true
    const environments = useEnvironmentsStore()
    environments.list = [env('home', null), env('work', 59.4)]
    environments.membershipByEnv = {
      home: { a: { joinId: 'j1', concurrencyToken: 't' } },
      work: { b: { joinId: 'j2', concurrencyToken: 't' } },
    }
  })

  it('covers every place’s restaurants under All, measured from the first located place', () => {
    const { restaurants, origin } = scope()
    expect(restaurants.value.map((x) => x.id)).toEqual(['a', 'b'])
    expect(origin.value).toEqual({ lat: 59.4, lon: 24.7 })
  })

  it('narrows to the selected place and has no origin when that place has no location', () => {
    useEnvironmentsStore().selectEnvironment('home')
    const { restaurants, origin } = scope()
    expect(restaurants.value.map((x) => x.id)).toEqual(['a'])
    expect(origin.value).toBeNull()
  })
})

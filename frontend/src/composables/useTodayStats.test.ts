import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { TODAY_OFFERS_LIMIT, useTodayStats, type Origin } from './useTodayStats'
import { useRestaurantsStore } from '../stores/restaurants'
import type { Restaurant } from '../types/restaurant'

function restaurant(id: string, over: Partial<Restaurant> = {}): Restaurant {
  return {
    id, concurrencyToken: '', name: id, city: 'Tallinn', latitude: 59.437, longitude: 24.745,
    offerTimeText: '11:00–15:00', parkingInfo: '', openingInfo: '', hasOffers: true, isFastFood: false,
    offersResourceUrl: null, offerProviderId: null, ...over,
  }
}

function run(list: Restaurant[], origin: Origin | null) {
  let result!: ReturnType<typeof useTodayStats>
  mount(defineComponent({ setup() { result = useTodayStats(ref(list), ref(origin)); return () => h('div') } }))
  return result
}

describe('useTodayStats', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 10, 13, 18))
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('loads offers for at most one page of restaurants that publish them', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    const list = [restaurant('none', { hasOffers: false }), ...Array.from({ length: 25 }, (_, i) => restaurant(`r${i}`))]
    run(list, null)
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(TODAY_OFFERS_LIMIT)
    expect(vi.mocked(fetch).mock.calls.some(([url]) => String(url).includes('/none/'))).toBe(false)
  })

  it('computes stats from loaded offers and counts down to the nearest restaurant’s window', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    const near = restaurant('near', { latitude: 59.437, longitude: 24.745, offerTimeText: '11:00–15:00' })
    const far = restaurant('far', { latitude: 59.45, longitude: 24.8, offerTimeText: '11:00–14:00' })
    const { stats, lunch } = run([near, far], { lat: 59.437, lon: 24.745 })

    const store = useRestaurantsStore()
    store.offersById.near = { offers: [{ offerText: 'Soup', offerPrice: '4.50 EUR' }], loading: false, error: null, loaded: true }
    store.offersById.far = { offers: [{ offerText: 'Curry', offerPrice: '6.90 EUR' }], loading: false, error: null, loaded: true }

    expect(stats.value.offerCount).toBe(2)
    expect(stats.value.nearest?.restaurant.id).toBe('near')
    expect(stats.value.cheapest[0].offer.offerText).toBe('Soup')
    expect(lunch.value).toMatchObject({ endLabel: '15:00', remainingLabel: '1:42' })
  })

  it('without an origin follows the window that closes first', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    const { lunch } = run([restaurant('a', { offerTimeText: '11:00–15:00' }), restaurant('b', { offerTimeText: '11:30–14:30' })], null)
    const store = useRestaurantsStore()
    store.offersById.a = { offers: [{ offerText: 'x', offerPrice: null }], loading: false, error: null, loaded: true }
    store.offersById.b = { offers: [{ offerText: 'y', offerPrice: null }], loading: false, error: null, loaded: true }
    expect(lunch.value?.endLabel).toBe('14:30')
  })
})

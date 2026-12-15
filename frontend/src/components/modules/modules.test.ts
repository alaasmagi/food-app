import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import TodayNumbers from './TodayNumbers.vue'
import CheapestToday from './CheapestToday.vue'
import RecentSpins from './RecentSpins.vue'
import WinsThisMonth from './WinsThisMonth.vue'
import TodaysPick from './TodaysPick.vue'
import YourWheels from './YourWheels.vue'
import RailLayout from '../layout/RailLayout.vue'
import { computeTodayStats } from '../../utils/todayStats'
import type { Restaurant } from '../../types/restaurant'
import type { WheelSpin } from '../../types/wheelSpin'
import type { UserWheel } from '../../types/wheel'

const push = vi.fn()
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }))

function restaurant(name: string, over: Partial<Restaurant> = {}): Restaurant {
  return {
    id: name, concurrencyToken: '', name, city: 'Tallinn', latitude: 59.437, longitude: 24.745,
    offerTimeText: '11:00–15:00', parkingInfo: '', openingInfo: '', hasOffers: true, isFastFood: false,
    offersResourceUrl: null, offerProviderId: null, ...over,
  }
}

function spin(restaurantName: string, at: Date, over: Partial<WheelSpin> = {}): WheelSpin {
  return { id: `${restaurantName}-${at.getTime()}`, wheelName: 'Lunch picks', restaurantName, offerText: null, offerPrice: null, spunAtUtc: at.toISOString(), ...over }
}

// The modules load their own data on mount; the API answers with what the test seeds.
function stubApi(data: { spins?: WheelSpin[]; wheels?: UserWheel[]; restaurants?: Restaurant[] }) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const body = url.includes('/wheel-spins') ? data.spins : url.includes('/user-wheels') ? data.wheels : url.endsWith('/restaurants') ? data.restaurants : []
      return new Response(JSON.stringify(body ?? []), { status: 200 })
    }),
  )
}

describe('FoodRoulette modules', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    push.mockClear()
    stubApi({})
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('Today in numbers leaves out tiles without data', () => {
    const empty = mount(TodayNumbers, { props: { stats: computeTodayStats([]), lunch: null } })
    expect(empty.findAll('.numbers__label').map((l) => l.text())).toEqual(['Offers today'])

    const stats = computeTodayStats([{ restaurant: restaurant('F-hoone'), meters: 350, offers: [{ offerText: 'Soup', offerPrice: '6.90 EUR' }] }])
    const full = mount(TodayNumbers, { props: { stats, lunch: { endLabel: '15:00', remainingLabel: '1:42', progress: 0.62 } } })
    expect(full.findAll('.numbers__value').map((v) => v.text())).toEqual(['1', '6.90 €', '350 m', '1:42'])
    expect(full.find('.numbers__note').text()).toBe('F-hoone')
    expect(full.findAll('.numbers__label')[3].text()).toBe('Left to 15:00')
    expect(full.find('.numbers__fill').attributes('style')).toContain('width: 62%')
  })

  it('Cheapest today ranks offers and shows how many it lists of the total', () => {
    const stats = computeTodayStats([
      { restaurant: restaurant('F-hoone'), meters: 350, offers: [{ offerText: 'Soup', offerPrice: '4.50 EUR' }, { offerText: 'Curry', offerPrice: '6.90 EUR' }] },
    ], 1)
    const wrapper = mount(CheapestToday, { props: { stats } })
    expect(wrapper.find('.module__meta').text()).toBe('1 of 2')
    expect(wrapper.find('.cheapest__row--top .cheapest__offer').text()).toBe('Soup')
    expect(wrapper.find('.cheapest__where').text()).toBe('F-hoone · 350 m')
  })

  it('Recent spins shows the last five spins of one wheel, newest highlighted', async () => {
    stubApi({ spins: [
      spin('Other', new Date(2026, 11, 11), { wheelName: 'Friday treats' }),
      ...['A', 'B', 'C', 'D', 'E', 'F'].map((n, i) => spin(n, new Date(2026, 11, 10 - i), { offerPrice: '7.50 EUR' })),
    ] })
    const wrapper = mount(RecentSpins, { props: { wheelName: 'Lunch picks' } })
    await flushPromises()

    expect(wrapper.find('.module__meta').text()).toBe('Lunch picks')
    expect(wrapper.findAll('.recent__name').map((n) => n.text())).toEqual(['A', 'B', 'C', 'D', 'E'])
    expect(wrapper.find('.recent__row--latest .recent__day').text()).toBe('THU 10')
  })

  it('Recent spins defaults to the wheel spun last and hides without spins', async () => {
    const none = mount(RecentSpins)
    await flushPromises()
    expect(none.find('.module').exists()).toBe(false)

    setActivePinia(createPinia())
    stubApi({ spins: [spin('Other', new Date(2026, 11, 11), { wheelName: 'Friday treats' }), spin('A', new Date(2026, 11, 10))] })
    const wrapper = mount(RecentSpins)
    await flushPromises()
    expect(wrapper.findAll('.recent__name').map((n) => n.text())).toEqual(['Other'])
  })

  it('Wins this month sizes bars against the leader', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 15, 12))
    stubApi({ spins: [
      spin('Vapiano', new Date(2026, 11, 10)),
      spin('Vapiano', new Date(2026, 11, 9)),
      spin('F-hoone', new Date(2026, 11, 8)),
    ] })
    const wrapper = mount(WinsThisMonth, { props: { wheelName: 'Lunch picks' } })
    await flushPromises()

    expect(wrapper.find('.module__meta').text()).toBe('3 spins')
    const fills = wrapper.findAll('.wins__fill').map((f) => f.attributes('style'))
    expect(fills[0]).toContain('width: 100%')
    expect(fills[1]).toContain('width: 50%')
  })

  it("Today's pick shows today's latest spin and opens its wheel on Spin again", async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 10, 12))
    stubApi({
      spins: [spin('Vapiano', new Date(2026, 11, 10, 11), { offerText: 'Penne arrabbiata', offerPrice: '7.50 EUR' })],
      wheels: [{ id: 'w1', concurrencyToken: 't', name: 'Lunch picks', restaurantNames: ['Vapiano', 'F-hoone'], isPublic: false }],
      restaurants: [restaurant('Vapiano')],
    })

    const wrapper = mount(TodaysPick, { props: { origin: { lat: 59.437, lon: 24.745 } } })
    await flushPromises()

    expect(wrapper.find('.pick__name').text()).toBe('Vapiano')
    expect(wrapper.find('.pick__offer').text()).toContain('Penne arrabbiata')
    expect(wrapper.find('.pick__offer').text()).toContain('7.50 EUR · 0 m')
    expect(wrapper.find('.spinner__seg--winner').text()).toBe('Vapiano')

    await wrapper.findAll('button').find((b) => b.text() === 'Spin again')!.trigger('click')
    expect(push).toHaveBeenCalledWith({ name: 'wheel', query: { wheel: 'w1' } })
  })

  it("Today's pick stays hidden until there is a spin today", async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 10, 12))
    stubApi({ spins: [spin('Vapiano', new Date(2026, 11, 9, 11))] })
    const wrapper = mount(TodaysPick)
    await flushPromises()
    expect(wrapper.find('.pick').exists()).toBe(false)
  })

  it('Your wheels links each wheel to the Wheels page with it selected', async () => {
    stubApi({ wheels: [{ id: 'w1', concurrencyToken: 't', name: 'Lunch picks', restaurantNames: ['A', 'B'], isPublic: false }] })
    const wrapper = mount(YourWheels)
    await flushPromises()

    expect(wrapper.find('.module__meta').text()).toBe('1 wheel')
    await wrapper.find('.your-wheels__row').trigger('click')
    expect(push).toHaveBeenCalledWith({ name: 'wheel', query: { wheel: 'w1' } })
  })

  it('RailLayout renders the rail only when it has modules', () => {
    expect(mount(RailLayout, { slots: { default: 'Body', rail: '<p>Module</p>' } }).find('.rail-layout__rail').text()).toBe('Module')
    expect(mount(RailLayout, { slots: { default: 'Body', header: 'Head' }, props: { railFirst: true } }).find('.rail-layout__header').text()).toBe('Head')
  })
})

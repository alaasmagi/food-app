import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import DashboardView from './DashboardView.vue'
import RestaurantMap from '../components/restaurant/RestaurantMap.vue'
import { useRestaurantsStore } from '../stores/restaurants'
import type { Restaurant } from '../types/restaurant'

function json(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

function restaurant(id: string, name: string, over: Partial<Restaurant> = {}): Restaurant {
  return {
    id,
    concurrencyToken: '',
    name,
    city: 'Tallinn',
    latitude: 0,
    longitude: 0,
    offerTimeText: '11:00 to 14:00',
    parkingInfo: 'Street',
    openingInfo: 'Mon to Fri',
    hasOffers: false,
    isFastFood: false,
    offersResourceUrl: null,
    offerProviderId: null,
    ...over,
  }
}

/**
 * Stubs every dashboard load. `members` lists the restaurant ids that belong to
 * environment "e1"; everything else is a non-member of that environment.
 */
function stubFetch(restaurants: Restaurant[], members: string[]) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url.includes('dining-environments')) {
        return Promise.resolve(json([{ id: 'e1', concurrencyToken: 't', name: 'Work', description: null }]))
      }
      if (url.includes('environment-restaurants')) {
        return Promise.resolve(
          json(members.map((rid, i) => ({ id: `m${i}`, concurrencyToken: 't', environmentId: 'e1', restaurantId: rid }))),
        )
      }
      // The "All" list view fetches a page envelope; checked before the bare-array /restaurants.
      if (url.includes('/restaurants/page')) {
        return Promise.resolve(
          json({ items: restaurants, total: restaurants.length, page: 1, pageSize: 20 }),
        )
      }
      if (url.includes('/restaurants')) {
        return Promise.resolve(json(restaurants))
      }
      // favourites and anything else
      return Promise.resolve(json([]))
    }),
  )
}

// Environment selection uses underline tabs (.ds-tabs__tab); the List/Map view
// switch is a separate segmented control (.dashboard__view-btn).
function envTabs(wrapper: VueWrapper) {
  return wrapper.find('.dashboard__tabs').findAll('.ds-tabs__tab')
}
function viewTabs(wrapper: VueWrapper) {
  return wrapper.find('.dashboard__view-toggle').findAll('.dashboard__view-btn')
}

// Leaflet cannot render in jsdom; stub the map so mounting the map view is safe and
// the set it receives can be inspected via props.
const mountWithMapStub = () =>
  mount(DashboardView, { global: { stubs: { RestaurantMap: true } } })

// The list is the default view (Figma v2 02); the List tab (index 0) is clicked to make that explicit.
async function showList(wrapper: VueWrapper) {
  await viewTabs(wrapper)[0].trigger('click')
  await flushPromises()
}
async function showMap(wrapper: VueWrapper) {
  await viewTabs(wrapper)[1].trigger('click')
  await flushPromises()
}

describe('DashboardView with a specific environment selected', () => {
  beforeEach(() => setActivePinia(createPinia()))
  afterEach(() => vi.unstubAllGlobals())

  it('narrows the list to the environment members, each with a Remove action', async () => {
    // r1 is a member of "Work"; r2 is not.
    stubFetch([restaurant('r1', 'Alpha'), restaurant('r2', 'Beta')], ['r1'])

    const wrapper = mountWithMapStub()
    await flushPromises()

    // Select the "Work" tab (index 1; index 0 is "All").
    const tabs = envTabs(wrapper)
    expect(tabs.map((t) => t.text())).toEqual(['All', 'Work'])
    await tabs[1].trigger('click')
    await showList(wrapper)

    // Only the member is listed — the tab reads as a curated set, not the catalog.
    const names = wrapper.findAll('.restaurant__name').map((n) => n.text())
    expect(names).toEqual(['Alpha'])

    // Members expose Remove; adding happens through the picker.
    const buttons = wrapper.findAll('button').map((b) => b.text())
    expect(buttons).toContain('Remove from place')
    expect(buttons).not.toContain('Add to place')
    // The picker entry point is present.
    expect(buttons).toContain('Add restaurants')
  })

  it('shows an empty state and the Add picker entry when the environment has no members', async () => {
    // "Work" has no members yet — the user selects it to start adding restaurants.
    stubFetch([restaurant('r1', 'Alpha'), restaurant('r2', 'Beta')], [])

    const wrapper = mountWithMapStub()
    await flushPromises()

    await envTabs(wrapper)[1].trigger('click')
    await showList(wrapper)

    // No restaurant cards; a named empty state guides the user to the picker.
    expect(wrapper.findAll('.restaurant__name')).toHaveLength(0)
    expect(wrapper.find('.dashboard__status').text()).toContain('No restaurants in Work yet')
    expect(wrapper.findAll('button').map((b) => b.text())).toContain('Add restaurants')
  })

  it('hides membership actions and the picker entry under "All"', async () => {
    stubFetch([restaurant('r1', 'Alpha')], ['r1'])

    const wrapper = mountWithMapStub()
    await flushPromises()
    // "All" is selected by default; switch to the list to inspect the cards.
    await showList(wrapper)

    const buttons = wrapper.findAll('button').map((b) => b.text())
    expect(buttons).not.toContain('Add to place')
    expect(buttons).not.toContain('Remove from place')
    expect(buttons).not.toContain('Add restaurants')
    // The viewport set is visible under "All".
    expect(wrapper.findAll('.restaurant__name').map((n) => n.text())).toEqual(['Alpha'])
  })

  it('opens the Add-restaurants picker showing all restaurants with an Added state for members', async () => {
    stubFetch([restaurant('r1', 'Alpha'), restaurant('r2', 'Beta')], ['r1'])

    const wrapper = mountWithMapStub()
    await flushPromises()

    await envTabs(wrapper)[1].trigger('click')
    // The picker entry point ("Add restaurants") only renders in the list view.
    await showList(wrapper)

    const addButton = wrapper.findAll('button').find((b) => b.text() === 'Add restaurants')!
    await addButton.trigger('click')
    await flushPromises()

    // The paged picker shows every restaurant; the member (Alpha) reads "Added", the non-member
    // (Beta) is addable — rather than filtering members out (which breaks with paging).
    const dialogNames = wrapper.findAll('.picker__name').map((n) => n.text())
    expect(dialogNames).toEqual(['Alpha', 'Beta'])
    const rowButtons = wrapper.findAll('.picker__row button').map((b) => b.text())
    expect(rowButtons).toEqual(['Added', 'Add'])
  })
})

describe('DashboardView list/map toggle', () => {
  beforeEach(() => setActivePinia(createPinia()))
  afterEach(() => vi.unstubAllGlobals())

  it('offers a List/Map toggle and shows the list by default', async () => {
    stubFetch([restaurant('r1', 'Alpha')], ['r1'])

    const wrapper = mountWithMapStub()
    await flushPromises()

    expect(viewTabs(wrapper).map((t) => t.text())).toEqual(['List', 'Map'])
    // List is the default view: cards render, the map does not.
    expect(wrapper.findComponent(RestaurantMap).exists()).toBe(false)
    expect(wrapper.findAll('.restaurant__name').map((n) => n.text())).toEqual(['Alpha'])
  })

  it('keeps the map mounted while a viewport fetch is loading', async () => {
    // Regression: gating the map behind the loading state unmounted it on every pan/zoom, which reset
    // it to the default view (zoom-out) and re-emitted bounds in a refetch loop.
    stubFetch([restaurant('r1', 'Alpha')], ['r1'])

    const pinia = createPinia()
    const wrapper = mount(DashboardView, {
      global: { plugins: [pinia], stubs: { RestaurantMap: true } },
    })
    await flushPromises()
    await showMap(wrapper)

    const store = useRestaurantsStore(pinia)
    store.areaLoading = true // simulate an in-flight viewport fetch
    await wrapper.vm.$nextTick()

    // The map is still mounted (not replaced by a "Loading" placeholder).
    expect(wrapper.findComponent(RestaurantMap).exists()).toBe(true)
  })

  it('shows restaurant-card skeletons while the list is loading', async () => {
    stubFetch([restaurant('r1', 'Alpha')], [])

    const pinia = createPinia()
    const wrapper = mount(DashboardView, { global: { plugins: [pinia], stubs: { RestaurantMap: true } } })
    await flushPromises()
    await showList(wrapper)

    useRestaurantsStore(pinia).pagedLoading = true
    await wrapper.vm.$nextTick()

    expect(wrapper.findAll('.ds-skeleton-pattern--restaurant-card')).toHaveLength(3)
    expect(wrapper.find('.restaurant').exists()).toBe(false)
  })

  it('passes the fetched viewport set to the map under "All"', async () => {
    stubFetch([restaurant('r1', 'Alpha'), restaurant('r2', 'Beta')], ['r1'])

    // Share one explicit pinia between the mounted component and the store handle we drive, so the
    // viewport we load is the same one the component's map prop reads.
    const pinia = createPinia()
    const wrapper = mount(DashboardView, {
      global: { plugins: [pinia], stubs: { RestaurantMap: true } },
    })
    await flushPromises()
    await showMap(wrapper)

    expect(wrapper.findComponent(RestaurantMap).exists()).toBe(true)
    // The map drives the viewport by reporting bounds, which the dashboard turns into a
    // store.loadInBounds. Exercise that store path directly.
    const store = useRestaurantsStore(pinia)
    await store.loadInBounds({ minLat: 59.3, minLon: 24.55, maxLat: 59.58, maxLon: 24.95 })
    await flushPromises()
    await wrapper.vm.$nextTick()

    // Under "All" the map then receives the fetched viewport restaurants.
    const map = wrapper.findComponent(RestaurantMap)
    expect((map.props('restaurants') as Restaurant[]).map((r) => r.id)).toEqual(['r1', 'r2'])
  })

  it('switching to the list shows cards, then back to the map hides them', async () => {
    stubFetch([restaurant('r1', 'Alpha'), restaurant('r2', 'Beta')], ['r1'])

    const wrapper = mountWithMapStub()
    await flushPromises()

    await showList(wrapper)
    expect(wrapper.findComponent(RestaurantMap).exists()).toBe(false)
    expect(wrapper.findAll('.restaurant__name').length).toBe(2)

    await viewTabs(wrapper)[1].trigger('click') // Map
    await flushPromises()
    expect(wrapper.findComponent(RestaurantMap).exists()).toBe(true)
    expect(wrapper.findAll('.restaurant__name').length).toBe(0)
  })

  it('narrows both the list and the map to environment members', async () => {
    // r1 and r3 belong to "Work"; r2 does not.
    stubFetch([restaurant('r1', 'Alpha'), restaurant('r2', 'Beta'), restaurant('r3', 'Gamma')], ['r1', 'r3'])

    const wrapper = mountWithMapStub()
    await flushPromises()

    await envTabs(wrapper)[1].trigger('click') // Work
    await showList(wrapper)

    // List view shows only the environment's members now.
    expect(wrapper.findAll('.restaurant__name').map((n) => n.text())).toEqual(['Alpha', 'Gamma'])

    await viewTabs(wrapper)[1].trigger('click') // Map
    await flushPromises()

    // Map shows the same members.
    const map = wrapper.findComponent(RestaurantMap)
    expect((map.props('restaurants') as Restaurant[]).map((r) => r.id)).toEqual(['r1', 'r3'])
  })
})

describe('DashboardView on wide screens', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('keeps the List/Map toggle and adds the module rail (Figma v2)', async () => {
    stubFetch([restaurant('r1', 'Alpha'), restaurant('r2', 'Beta')], ['r1'])

    const wrapper = mountWithMapStub()
    await flushPromises()

    expect(wrapper.find('.dashboard__view-toggle').exists()).toBe(true)
    expect(wrapper.find('.rail-layout__rail').exists()).toBe(true)
    expect(wrapper.findAll('.numbers__label').map((n) => n.text())).toContain('Offers today')
    expect(wrapper.findAll('.restaurant__name').map((n) => n.text())).toEqual(['Alpha', 'Beta'])
  })

  it('hands the map a new focus request on every "Show on map" click, also for the same restaurant', async () => {
    stubFetch([restaurant('r1', 'Alpha', { latitude: 59.43, longitude: 24.75 })], [])

    const wrapper = mountWithMapStub()
    await flushPromises()
    // "Show on map" switches to the map, so the list is reopened before each click.
    const showOnMap = async () => {
      await showList(wrapper)
      await wrapper.findAll('.restaurant button').find((b) => b.text() === 'Show on map')!.trigger('click')
    }

    await showOnMap()
    const first = wrapper.findComponent(RestaurantMap).props('focusRestaurant')
    await showOnMap()
    const second = wrapper.findComponent(RestaurantMap).props('focusRestaurant')

    expect(first?.id).toBe('r1')
    expect(second?.id).toBe('r1')
    expect(second).not.toBe(first)
  })
})

describe('DashboardView page eyebrow', () => {
  beforeEach(() => setActivePinia(createPinia()))
  afterEach(() => vi.unstubAllGlobals())

  const eyebrow = (wrapper: VueWrapper) => wrapper.find('.page-title__eyebrow').text()

  it('names All, the selected place and the map view', async () => {
    stubFetch([restaurant('r1', 'Alpha')], ['r1'])

    const wrapper = mountWithMapStub()
    await flushPromises()
    expect(eyebrow(wrapper)).toBe('02 / Restaurants · All')

    await envTabs(wrapper)[1].trigger('click') // Work
    await flushPromises()
    expect(eyebrow(wrapper)).toBe('03 / Restaurants · Work')

    await showMap(wrapper)
    expect(eyebrow(wrapper)).toBe('04 / Restaurants · Map')
  })

  it('shows the first-run eyebrow when there are no places yet', async () => {
    vi.stubGlobal('fetch', vi.fn((url: string) =>
      Promise.resolve(url.includes('/restaurants/page') ? json({ items: [], total: 0, page: 1, pageSize: 20 }) : json([])),
    ))

    const wrapper = mountWithMapStub()
    await flushPromises()

    expect(eyebrow(wrapper)).toBe('13 / First run')
    // Figma 13: only the first-run card and the How it works module, no tabs or list.
    expect(wrapper.find('.rail-layout__rail').text()).toContain('How FoodRoulette works')
    expect(wrapper.find('.dashboard__tabs').exists()).toBe(false)
  })

  it('drops the suffix on narrow screens', async () => {
    // Every media query matches, so the narrow rule applies.
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }))
    stubFetch([restaurant('r1', 'Alpha')], ['r1'])

    const wrapper = mountWithMapStub()
    await flushPromises()

    expect(eyebrow(wrapper)).toBe('02 / Restaurants')
  })
})

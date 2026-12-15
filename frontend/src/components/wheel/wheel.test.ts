import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import WheelEditorDialog from './WheelEditorDialog.vue'
import WheelSpinner from './WheelSpinner.vue'
import WheelView from '../../views/WheelView.vue'
import { useWheelsStore } from '../../stores/wheels'
import { useWheelSpinsStore } from '../../stores/wheelSpins'
import type { Restaurant } from '../../types/restaurant'
import type { UserWheel } from '../../types/wheel'

const copyShareLink = vi.fn()
vi.mock('../../composables/useShareWheelLink', () => ({
  useShareWheelLink: () => ({ copyShareLink }),
}))

function restaurant(id: string, name: string): Restaurant {
  return {
    id,
    concurrencyToken: '',
    name,
    city: 'Tallinn',
    latitude: 0,
    longitude: 0,
    offerTimeText: '',
    parkingInfo: '',
    openingInfo: '',
    hasOffers: true,
    isFastFood: false,
    offersResourceUrl: null,
    offerProviderId: null,
  }
}

const RouterLinkStub = { template: '<a><slot /></a>' }

function pageResponse(names: string[]) {
  const items = names.map((n, i) => restaurant(`r${i + 1}`, n))
  return new Response(JSON.stringify({ items, total: items.length, page: 1, pageSize: 20 }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

// Each call gets a fresh Response; the picker's restaurant page gets `names`, every other endpoint `[]`.
function stubFetch(names: string[]) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      url.includes('/restaurants/page') ? pageResponse(names) : new Response('[]', { status: 200 }),
    ),
  )
}

describe('WheelEditorDialog', () => {

  beforeEach(() => {
    setActivePinia(createPinia())
    copyShareLink.mockClear()
    stubFetch(['Alpha', 'Beta', 'Gamma'])
  })
  afterEach(() => vi.unstubAllGlobals())

  it('blocks save until at least 2 restaurants are checked', async () => {
    const wheels = useWheelsStore()
    const createSpy = vi.spyOn(wheels, 'createWheel').mockResolvedValue()

    const wrapper = mount(WheelEditorDialog, { props: { open: true, wheel: null } })
    await flushPromises() // let the first page load
    await wrapper.findAll('input')[0].setValue('Lunch') // name
    await wrapper.findAll('.wheel-editor__list input')[0].setValue(true) // one restaurant

    const saveButton = wrapper.findAll('button').find((b) => b.text() === 'Save')!
    await saveButton.trigger('click')
    expect(createSpy).not.toHaveBeenCalled()
  })

  it('saves the checked restaurants by name with the public switch', async () => {
    const wheels = useWheelsStore()
    const createSpy = vi.spyOn(wheels, 'createWheel').mockResolvedValue()

    const wrapper = mount(WheelEditorDialog, { props: { open: true, wheel: null } })
    await flushPromises()
    await wrapper.findAll('input')[0].setValue('Lunch') // name
    const rows = wrapper.findAll('.wheel-editor__list input')
    await rows[0].setValue(true) // Alpha
    await rows[2].setValue(true) // Gamma

    const saveButton = wrapper.findAll('button').find((b) => b.text() === 'Save')!
    await saveButton.trigger('click')
    await flushPromises()

    expect(createSpy).toHaveBeenCalledWith({
      name: 'Lunch',
      restaurantNames: ['Alpha', 'Gamma'],
      isPublic: false,
    })
  })

  it('pre-selects an edited wheel by name without needing the full catalog', async () => {
    const wheels = useWheelsStore()
    const updateSpy = vi.spyOn(wheels, 'updateWheel').mockResolvedValue()
    const wheel: UserWheel = {
      id: 'w1',
      concurrencyToken: 't',
      name: 'Lunch',
      restaurantNames: ['Alpha', 'Gamma'],
      isPublic: false,
    }

    const wrapper = mount(WheelEditorDialog, { props: { open: false, wheel } })
    await wrapper.setProps({ open: true })
    await flushPromises()

    // The two members are counted as selected even though the picker only holds one page.
    expect(wrapper.text()).toContain('2 selected')

    const saveButton = wrapper.findAll('button').find((b) => b.text() === 'Save')!
    await saveButton.trigger('click')
    await flushPromises()
    expect(updateSpy).toHaveBeenCalledWith('w1', {
      name: 'Lunch',
      restaurantNames: ['Alpha', 'Gamma'],
      isPublic: false,
    })
  })

  it('shows a "Copy share link" action for a saved public wheel and copies on click', async () => {
    const wheel: UserWheel = {
      id: 'w1',
      concurrencyToken: 't',
      name: 'Lunch',
      restaurantNames: ['Alpha', 'Beta'],
      isPublic: true,
    }

    // Mount closed, then open so the dialog hydrates isPublic from the wheel.
    const wrapper = mount(WheelEditorDialog, { props: { open: false, wheel } })
    await wrapper.setProps({ open: true })
    await flushPromises()

    const shareButton = wrapper.findAll('button').find((b) => b.text() === 'Copy share link')!
    expect(shareButton).toBeTruthy()

    await shareButton.trigger('click')
    expect(copyShareLink).toHaveBeenCalledWith('w1')
  })

  it('shows no share action for a new, unsaved wheel even with the public switch on', async () => {
    const wrapper = mount(WheelEditorDialog, { props: { open: false, wheel: null } })
    await wrapper.setProps({ open: true })
    await flushPromises()
    // Turn the public switch on.
    await wrapper.find('.wheel-editor__public input').setValue(true)

    const shareButton = wrapper.findAll('button').find((b) => b.text() === 'Copy share link')
    expect(shareButton).toBeUndefined()
  })
})

describe('WheelSpinner', () => {
  it('renders one segment per name', () => {
    const wrapper = mount(WheelSpinner, { props: { names: ['A', 'B', 'C'] } })
    expect(wrapper.findAll('path')).toHaveLength(3)
  })

  it('spin() emits a name from the list once the animation settles', async () => {
    const wrapper = mount(WheelSpinner, { props: { names: ['A', 'B', 'C'] } })
    await wrapper.find('button').trigger('click') // Spin
    await wrapper.find('.spinner__rotor').trigger('transitionend', { propertyName: 'transform' })

    const emitted = wrapper.emitted('result')
    expect(emitted).toHaveLength(1)
    expect(['A', 'B', 'C']).toContain(emitted![0][0])
  })

  it('cannot spin with fewer than 2 names', async () => {
    const wrapper = mount(WheelSpinner, { props: { names: ['Only'] } })
    await wrapper.find('button').trigger('click')
    await wrapper.find('.spinner__rotor').trigger('transitionend', { propertyName: 'transform' })
    expect(wrapper.emitted('result')).toBeUndefined()
  })

  it('highlights the winning segment once settled', async () => {
    const wrapper = mount(WheelSpinner, { props: { names: ['A', 'B', 'C'] } })
    // Nothing highlighted before a spin.
    expect(wrapper.findAll('.spinner__seg--winner')).toHaveLength(0)

    await wrapper.find('button').trigger('click')
    await wrapper.find('.spinner__rotor').trigger('transitionend', { propertyName: 'transform' })

    // Only the winner is highlighted, and its name is shown in the readout.
    expect(wrapper.findAll('.spinner__seg--winner')).toHaveLength(1)
    expect(wrapper.find('.spinner__result-name').text()).toBe(wrapper.emitted('result')![0][0])
  })

  it('landOn rests the wheel on that restaurant and marks it the winner without spinning', () => {
    const wrapper = mount(WheelSpinner, { props: { names: ['A', 'B', 'C', 'D'], landOn: 'B', hideControls: true } })
    const winners = wrapper.findAll('.spinner__seg--winner')
    expect(winners).toHaveLength(1)
    expect(winners[0].text()).toBe('B')
    // Segment B spans 90–180°, so its centre (135°) is turned back under the top pointer.
    expect(wrapper.find('.spinner__rotor').attributes('style')).toContain('rotate(-135deg)')
  })

  it('ignores a segment fill transition mid-spin (does not highlight the winner early)', async () => {
    const wrapper = mount(WheelSpinner, { props: { names: ['A', 'B', 'C'] } })
    await wrapper.find('button').trigger('click')
    await wrapper.find('.spinner__rotor').trigger('transitionend', { propertyName: 'transform' })
    expect(wrapper.emitted('result')).toHaveLength(1)

    // Second spin: un-highlighting the previous winner fires a fill transitionend that bubbles to the
    // rotor. It must NOT settle the wheel or light up the new winner while it is still turning.
    await wrapper.find('button').trigger('click')
    await wrapper.find('.spinner__rotor').trigger('transitionend', { propertyName: 'fill' })
    expect(wrapper.emitted('result')).toHaveLength(1)
    expect(wrapper.findAll('.spinner__seg--winner')).toHaveLength(0)

    // Only the transform transition (the wheel actually stopping) settles it.
    await wrapper.find('.spinner__rotor').trigger('transitionend', { propertyName: 'transform' })
    expect(wrapper.emitted('result')).toHaveLength(2)
    expect(wrapper.findAll('.spinner__seg--winner')).toHaveLength(1)
  })
})

describe('WheelView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    copyShareLink.mockClear()
  })

  it('lists wheels and opens the editor on "New wheel"', async () => {
    const wheels = useWheelsStore()
    wheels.list = [
      { id: 'w1', concurrencyToken: 't', name: 'Lunch picks', restaurantNames: ['A', 'B'], isPublic: false } as UserWheel,
    ]
    stubFetch([])

    const wrapper = mount(WheelView, { global: { stubs: { RouterLink: RouterLinkStub } } })
    expect(wrapper.text()).toContain('Lunch picks')
    expect(wrapper.find('.ds-dialog__overlay').exists()).toBe(false)

    const newButton = wrapper.findAll('button').find((b) => b.text() === 'New wheel')!
    await newButton.trigger('click')
    expect(wrapper.find('.ds-dialog__overlay').exists()).toBe(true)

    vi.unstubAllGlobals()
  })

  it('records each result as a spin of the selected wheel with today’s first offer', async () => {
    const wheels = useWheelsStore()
    wheels.list = [
      { id: 'w1', concurrencyToken: 't', name: 'Lunch picks', restaurantNames: ['Alpha', 'Beta'], isPublic: false } as UserWheel,
    ]
    const posts: unknown[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        if (url.includes('/wheel-spins') && init?.method === 'POST') {
          posts.push(JSON.parse(String(init.body)))
          return new Response(JSON.stringify({ id: 's1', spunAtUtc: '2026-12-10T11:00:00Z', ...posts[0] as object }), { status: 201 })
        }
        if (url.includes('/r1/offers')) return new Response(JSON.stringify([{ offerText: 'Soup', offerPrice: '4.50 EUR' }]), { status: 200 })
        if (url.endsWith('/api/v1/restaurants')) return new Response(JSON.stringify([restaurant('r1', 'Alpha')]), { status: 200 })
        return new Response('[]', { status: 200 })
      }),
    )

    const wrapper = mount(WheelView, { global: { stubs: { RouterLink: RouterLinkStub } } })
    await wrapper.find('.wheels__card').trigger('click')
    wrapper.findComponent(WheelSpinner).vm.$emit('result', 'Alpha')
    await flushPromises()

    expect(posts).toEqual([{ wheelName: 'Lunch picks', restaurantName: 'Alpha', offerText: 'Soup', offerPrice: '4.50 EUR' }])
    expect(useWheelSpinsStore().list[0].restaurantName).toBe('Alpha')

    vi.unstubAllGlobals()
  })

  it('shows a share action only on public wheel cards and copies on click', async () => {
    const wheels = useWheelsStore()
    wheels.list = [
      { id: 'w1', concurrencyToken: 't', name: 'Public wheel', restaurantNames: ['A', 'B'], isPublic: true } as UserWheel,
      { id: 'w2', concurrencyToken: 't', name: 'Private wheel', restaurantNames: ['A', 'B'], isPublic: false } as UserWheel,
    ]
    stubFetch([])

    const wrapper = mount(WheelView, { global: { stubs: { RouterLink: RouterLinkStub } } })

    const shareButtons = wrapper
      .findAll('button')
      .filter((b) => b.attributes('aria-label') === 'Copy share link')
    // Exactly one card (the public one) offers a share action.
    expect(shareButtons).toHaveLength(1)

    await shareButtons[0].trigger('click')
    expect(copyShareLink).toHaveBeenCalledWith('w1')

    vi.unstubAllGlobals()
  })
})

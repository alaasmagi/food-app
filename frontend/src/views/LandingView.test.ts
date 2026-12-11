import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import LandingView from './LandingView.vue'
import { useAuthStore } from '../stores/auth'

function mountLanding() {
  return mount(LandingView, { global: { stubs: { RouterLink: RouterLinkStub } } })
}

function button(wrapper: ReturnType<typeof mountLanding>, label: string) {
  const match = wrapper.findAll('button').find((b) => b.text() === label)
  if (!match) throw new Error(`No button "${label}"`)
  return match
}

describe('LandingView', () => {
  beforeEach(() => setActivePinia(createPinia()))
  afterEach(() => vi.restoreAllMocks())

  it.each([
    ['Sign in', '/'],
    ['Get started', '/'],
    ["Get started — it's free", '/'],
    ['Spin your first wheel', '/wheel'],
  ])('"%s" starts the Keycloak login returning to %s', async (label, returnTo) => {
    const auth = useAuthStore()
    const login = vi.spyOn(auth, 'login').mockImplementation(() => {})

    const wrapper = mountLanding()
    await button(wrapper, label).trigger('click')

    expect(login).toHaveBeenCalledWith(returnTo)
  })

  it('scrolls to the how-it-works section from "See how it works"', async () => {
    const wrapper = mountLanding()
    document.body.appendChild(wrapper.element)
    const section = document.getElementById('how-it-works')!
    section.scrollIntoView = vi.fn()

    await button(wrapper, 'See how it works').trigger('click')

    expect(section.scrollIntoView).toHaveBeenCalled()
    wrapper.unmount()
  })

  it('draws a six-segment wheel with one winner label', () => {
    const wrapper = mountLanding()

    expect(wrapper.findAll('.landing__wheel-seg')).toHaveLength(6)
    expect(wrapper.findAll('.landing__wheel-label--winner')).toHaveLength(1)
  })

  it('switches the theme from the nav "Dark mode" switch', async () => {
    const wrapper = mountLanding()
    const toggle = wrapper.find('input[role="switch"]')
    const before = document.documentElement.getAttribute('data-theme')

    await toggle.setValue(before !== 'dark')

    expect(document.documentElement.getAttribute('data-theme')).toBe(before === 'dark' ? 'light' : 'dark')
  })

  it('links the footer to the privacy page', () => {
    const wrapper = mountLanding()

    const link = wrapper.findAllComponents(RouterLinkStub).find((l) => l.text() === 'Privacy & Terms')
    expect(link?.props('to')).toBe('/privacy')
  })
})

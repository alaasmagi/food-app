import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Skeleton from './Skeleton.vue'
import SkeletonPattern from './SkeletonPattern.vue'

describe('Skeleton', () => {
  it('defaults to a decorative line', () => {
    const el = mount(Skeleton).find('.ds-skeleton')
    expect(el.classes()).toContain('ds-skeleton--line')
    expect(el.attributes('aria-hidden')).toBe('true')
  })

  it('reads numeric sizes as pixels and passes strings through', () => {
    const el = mount(Skeleton, { props: { shape: 'circle', width: 24, height: '50%' } }).find('.ds-skeleton')
    expect(el.classes()).toContain('ds-skeleton--circle')
    expect(el.attributes('style')).toContain('width: 24px')
    expect(el.attributes('style')).toContain('height: 50%')
  })
})

describe('SkeletonPattern', () => {
  it('announces loading with its label while the stubs stay decorative', () => {
    const wrapper = mount(SkeletonPattern, { props: { pattern: 'restaurant-card', label: 'Loading restaurants' } })
    const status = wrapper.find('[role="status"]')
    expect(status.attributes('aria-busy')).toBe('true')
    expect(status.classes()).toContain('ds-skeleton-pattern--restaurant-card')
    expect(status.text()).toBe('Loading restaurants')
    expect(wrapper.findAll('.ds-skeleton').length).toBeGreaterThan(0)
  })
})

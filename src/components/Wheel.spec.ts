import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Wheel from './Wheel.vue'
import type { Segment } from '../types'

const segments: Segment[] = [
  { id: 'a', label: 'Alpha', color: 'hsl(0 70% 50%)' },
  { id: 'b', label: 'Beta', color: 'hsl(120 70% 50%)' },
  { id: 'c', label: 'Gamma', color: 'hsl(240 70% 50%)' },
]

function mountWheel(overrides: Partial<Record<string, unknown>> = {}) {
  return mount(Wheel, {
    props: {
      segments,
      rotation: 0,
      spinning: false,
      activeIndex: null,
      ...overrides,
    },
  })
}

describe('Wheel', () => {
  it('renders one wedge per segment', () => {
    const wrapper = mountWheel()
    expect(wrapper.findAll('[data-wedge]')).toHaveLength(3)
  })

  it('applies the rotation to the wheel group', () => {
    const wrapper = mountWheel({ rotation: 45 })
    const group = wrapper.get('g[transform^="rotate("]')
    expect(group.attributes('transform')).toBe('rotate(45 200 200)')
  })

  it('emits drag events while pointer is down', async () => {
    const wrapper = mountWheel()
    const svg = wrapper.get('[data-testid="wheel-svg"]')
    await svg.trigger('pointerdown', { clientX: 100, clientY: 0, pointerId: 1 })
    expect(wrapper.emitted('drag-start')).toHaveLength(1)
    await svg.trigger('pointermove', { clientX: 120, clientY: 0, pointerId: 1 })
    expect(wrapper.emitted('drag-move')).toHaveLength(1)
    await svg.trigger('pointerup', { pointerId: 1 })
    expect(wrapper.emitted('drag-end')).toHaveLength(1)
  })

  it('does not start a drag with fewer than two segments', async () => {
    const wrapper = mountWheel({ segments: segments.slice(0, 1) })
    await wrapper.get('[data-testid="wheel-svg"]').trigger('pointerdown', {
      clientX: 100,
      clientY: 0,
      pointerId: 1,
    })
    expect(wrapper.emitted('drag-start')).toBeUndefined()
  })
})

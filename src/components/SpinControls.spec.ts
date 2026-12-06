import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SpinControls from './SpinControls.vue'

describe('SpinControls', () => {
  it('disables the button when spinning is not possible', () => {
    const wrapper = mount(SpinControls, {
      props: { canSpin: false, spinning: false, winner: null },
    })
    expect(
      wrapper.get('[data-testid="spin-button"]').attributes('disabled'),
    ).toBeDefined()
  })

  it('disables the button while spinning', () => {
    const wrapper = mount(SpinControls, {
      props: { canSpin: true, spinning: true, winner: null },
    })
    expect(
      wrapper.get('[data-testid="spin-button"]').attributes('disabled'),
    ).toBeDefined()
  })

  it('emits spin on click', async () => {
    const wrapper = mount(SpinControls, {
      props: { canSpin: true, spinning: false, winner: null },
    })
    await wrapper.get('[data-testid="spin-button"]').trigger('click')
    expect(wrapper.emitted('spin')).toHaveLength(1)
  })

  it('shows the winner only when the wheel rests', () => {
    const resting = mount(SpinControls, {
      props: { canSpin: true, spinning: false, winner: 'Wash dishes' },
    })
    expect(resting.get('[data-testid="result"]').text()).toBe('Wash dishes')

    const spinning = mount(SpinControls, {
      props: { canSpin: true, spinning: true, winner: 'Wash dishes' },
    })
    expect(spinning.find('[data-testid="result"]').exists()).toBe(false)
  })
})

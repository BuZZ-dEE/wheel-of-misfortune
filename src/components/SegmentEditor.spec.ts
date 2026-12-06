import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import SegmentEditor from './SegmentEditor.vue'
import type { Segment } from '../types'

const segments: Segment[] = [
  { id: 'a', label: 'Alpha', color: 'red' },
  { id: 'b', label: 'Beta', color: 'blue' },
]

describe('SegmentEditor', () => {
  it('emits add on submit and clears the input', async () => {
    const wrapper = mount(SegmentEditor, { props: { segments } })
    await wrapper
      .get('[data-testid="editor-add-input"]')
      .setValue('  New task ')
    await wrapper.get('[data-testid="editor-add"]').trigger('submit')
    expect(wrapper.emitted('add')?.[0]).toEqual(['  New task '])
    expect(
      (
        wrapper.get('[data-testid="editor-add-input"]')
          .element as HTMLInputElement
      ).value,
    ).toBe('')
  })

  it('disables add for blank input', () => {
    const wrapper = mount(SegmentEditor, { props: { segments } })
    expect(
      wrapper.get('[data-testid="editor-add"]').attributes('disabled'),
    ).toBeDefined()
  })

  it('emits rename when an inline label changes', async () => {
    const wrapper = mount(SegmentEditor, { props: { segments } })
    const inputs = wrapper.findAll('li input')
    await inputs[0].setValue('Alpha renamed')
    expect(wrapper.emitted('rename')?.[0]).toEqual(['a', 'Alpha renamed'])
  })

  it('emits remove per row', async () => {
    const wrapper = mount(SegmentEditor, { props: { segments } })
    await wrapper.findAll('li .remove')[1].trigger('click')
    expect(wrapper.emitted('remove')?.[0]).toEqual(['b'])
  })

  it('asks before clearing all', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true)
    const wrapper = mount(SegmentEditor, { props: { segments } })
    await wrapper.get('.clear').trigger('click')
    expect(confirmSpy).toHaveBeenCalled()
    expect(wrapper.emitted('clear')).toHaveLength(1)

    confirmSpy.mockReturnValue(false)
    await wrapper.get('.clear').trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
    confirmSpy.mockRestore()
  })

  it('shows an empty hint without segments', () => {
    const wrapper = mount(SegmentEditor, { props: { segments: [] } })
    expect(wrapper.find('.empty').exists()).toBe(true)
    expect(wrapper.find('.clear').exists()).toBe(false)
  })
})

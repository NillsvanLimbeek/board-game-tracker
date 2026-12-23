import { describe, expect, it, vi } from 'vitest'
import { button } from '@/lib/test-utils/form'
import { mountBasePrimaryButton } from '@/lib/test-utils/mount-base-primary-button'

describe('base primary button', () => {
  it('passes its attributes on to the button', () => {
    const wrapper = mountBasePrimaryButton({
      attrs: { label: 'Save', type: 'submit', disabled: true },
    })

    expect(button(wrapper, 'Save').attributes()).toMatchObject({ type: 'submit', disabled: '' })
  })

  it('is a link when given a route', () => {
    const wrapper = mountBasePrimaryButton({
      attrs: { label: 'Add a game', to: '/games/new' },
    })

    expect(button(wrapper, 'Add a game').attributes('href')).toBe('/games/new')
  })

  it('calls its click handler once per click', async () => {
    const onClick = vi.fn()
    const wrapper = mountBasePrimaryButton({
      attrs: { label: 'Try again', onClick },
    })

    await button(wrapper, 'Try again').trigger('click')

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('fills the button\'s slots', () => {
    const wrapper = mountBasePrimaryButton({
      slots: { leading: 'before', default: 'Save', trailing: 'after' },
    })

    expect(wrapper.get('button').text()).toMatch(/^before\s*Save\s*after$/)
  })
})

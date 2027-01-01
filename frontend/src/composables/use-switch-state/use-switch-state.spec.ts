import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { mountSwitchState } from '@/lib/test-utils/mount-switch-state'

describe('useSwitchState', () => {
  it('follows the saved state while nothing is being saved', () => {
    const { saved, state } = mountSwitchState(async () => {})
    expect(state.value).toBe(true)

    saved.value = false

    expect(state.value).toBe(false)
  })

  it('shows the tapped state while it\'s being saved', async () => {
    const { state, tap } = mountSwitchState(() => new Promise(() => {}))

    tap(false)
    await flushPromises()

    expect(state.value).toBe(false)
  })

  it('falls back to the saved state when saving fails', async () => {
    const answer = Promise.withResolvers<void>()
    const { state, tap } = mountSwitchState(() => answer.promise)
    tap(false)
    await flushPromises()
    expect(state.value).toBe(false)

    answer.reject(new Error('Nope'))
    await flushPromises()

    expect(state.value).toBe(true)
  })
})

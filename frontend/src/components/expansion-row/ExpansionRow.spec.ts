import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { failedResponse } from '@/lib/test-utils/fetch'
import { announcedErrors } from '@/lib/test-utils/mount-in-app'
import { mountExpansionRows, switches } from '@/lib/test-utils/mount-switch-rows'
import { goTo } from '@/lib/test-utils/router'
import { unmountPagesAfterEach } from '@/lib/test-utils/unmount-pages'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

unmountPagesAfterEach()

describe('expansion row', () => {
  it('reports a switch that couldn\'t be saved after leaving the screen, with the Expansion\'s name', async () => {
    const answer = Promise.withResolvers<Response>()
    fetchMock.mockReturnValue(answer.promise)
    const wrapper = await mountExpansionRows(['Landmarks'])

    await switches(wrapper)[0]!.trigger('click')
    await goTo(wrapper, '/elsewhere')
    expect(switches(wrapper)).toHaveLength(0)
    answer.resolve(failedResponse())

    await vi.waitFor(() => expect(announcedErrors()).toEqual(['Couldn\'t save the switch for Landmarks. Try again.']))
  })

  it('shows the tapped state while saving, then falls back and reports it outside the row', async () => {
    const answer = Promise.withResolvers<Response>()
    fetchMock.mockReturnValue(answer.promise)
    const wrapper = await mountExpansionRows(['Landmarks'])
    const toggle = switches(wrapper)[0]!

    await toggle.trigger('click')
    await flushPromises()
    expect(toggle.attributes('aria-checked')).toBe('false')
    answer.resolve(failedResponse())

    await vi.waitFor(() => expect(announcedErrors()).toEqual(['Couldn\'t save the switch for Landmarks. Try again.']))
    expect(toggle.attributes('aria-checked')).toBe('true')
    expect(wrapper.get('ul').text()).not.toContain('Couldn\'t save')
  })

  it('names both of two Expansions that couldn\'t be saved', async () => {
    fetchMock.mockImplementation(async () => failedResponse())
    const wrapper = await mountExpansionRows(['Landmarks', 'Rivers'])

    for (const toggle of switches(wrapper))
      await toggle.trigger('click')

    await vi.waitFor(() => expect(announcedErrors()).toEqual([
      'Couldn\'t save the switch for Landmarks. Try again.',
      'Couldn\'t save the switch for Rivers. Try again.',
    ]))
  })
})

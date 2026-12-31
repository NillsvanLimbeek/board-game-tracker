import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { failedResponse } from '@/lib/test-utils/fetch'
import { announcedErrors } from '@/lib/test-utils/mount-in-app'
import { HOUSE_RULE_SWITCH_ERROR, mountHouseRuleRows, switches } from '@/lib/test-utils/mount-switch-rows'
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

describe('house rule row', () => {
  it('reports a switch that couldn\'t be saved after leaving the screen', async () => {
    const answer = Promise.withResolvers<Response>()
    fetchMock.mockReturnValue(answer.promise)
    const wrapper = await mountHouseRuleRows(['No snacks.'])

    await switches(wrapper)[0]!.trigger('click')
    await goTo(wrapper, '/elsewhere')
    expect(switches(wrapper)).toHaveLength(0)
    answer.resolve(failedResponse())

    await vi.waitFor(() => expect(announcedErrors()).toEqual([HOUSE_RULE_SWITCH_ERROR]))
  })

  it('shows the tapped state while saving, then falls back and reports it outside the row', async () => {
    const answer = Promise.withResolvers<Response>()
    fetchMock.mockReturnValue(answer.promise)
    const wrapper = await mountHouseRuleRows(['No snacks.'])
    const toggle = switches(wrapper)[0]!

    await toggle.trigger('click')
    await flushPromises()
    expect(toggle.attributes('aria-checked')).toBe('false')
    answer.resolve(failedResponse())

    await vi.waitFor(() => expect(announcedErrors()).toEqual([HOUSE_RULE_SWITCH_ERROR]))
    expect(toggle.attributes('aria-checked')).toBe('true')
    expect(wrapper.get('ul').text()).not.toContain('Couldn\'t save')
  })

  it('reports both of two switches that couldn\'t be saved', async () => {
    fetchMock.mockImplementation(async () => failedResponse())
    const wrapper = await mountHouseRuleRows(['No snacks.', 'No phones.'])

    for (const toggle of switches(wrapper))
      await toggle.trigger('click')

    await vi.waitFor(() => expect(announcedErrors()).toEqual([HOUSE_RULE_SWITCH_ERROR, HOUSE_RULE_SWITCH_ERROR]))
  })

  it('reports quick taps on one switch once, after the last', async () => {
    const firstAnswer = Promise.withResolvers<Response>()
    const lastAnswer = Promise.withResolvers<Response>()
    fetchMock.mockReturnValueOnce(firstAnswer.promise).mockReturnValueOnce(lastAnswer.promise)
    const wrapper = await mountHouseRuleRows(['No snacks.'])
    await switches(wrapper)[0]!.trigger('click')
    await switches(wrapper)[0]!.trigger('click')

    firstAnswer.resolve(failedResponse())
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    await flushPromises()
    expect(announcedErrors()).toEqual([])
    lastAnswer.resolve(failedResponse())

    await vi.waitFor(() => expect(announcedErrors()).toEqual([HOUSE_RULE_SWITCH_ERROR]))
  })

  it('takes the error away when the switch is tapped again', async () => {
    fetchMock.mockImplementation(async () => failedResponse())
    const wrapper = await mountHouseRuleRows(['No snacks.'])
    await switches(wrapper)[0]!.trigger('click')
    await vi.waitFor(() => expect(announcedErrors()).toEqual([HOUSE_RULE_SWITCH_ERROR]))

    fetchMock.mockReturnValue(new Promise(() => {}))
    await switches(wrapper)[0]!.trigger('click')

    await vi.waitFor(() => expect(announcedErrors()).toEqual([]))
  })
})

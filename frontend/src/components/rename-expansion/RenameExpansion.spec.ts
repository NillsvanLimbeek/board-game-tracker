import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { failedResponse } from '@/lib/test-utils/fetch'
import { fillIn, submitForm } from '@/lib/test-utils/form'
import { gameWith } from '@/lib/test-utils/games'
import { announcedErrors, mountInApp } from '@/lib/test-utils/mount-in-app'
import { unmountPagesAfterEach } from '@/lib/test-utils/unmount-pages'
import RenameExpansion from './RenameExpansion.vue'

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

describe('rename expansion', () => {
  it('shows a failed rename in its form only', async () => {
    fetchMock.mockImplementation(async () => failedResponse())
    const expansion = { id: 1, name: 'Landmarks', active: true }
    const game = gameWith({
      expansions: [expansion],
    })
    const wrapper = await mountInApp(() => h(RenameExpansion, { game, expansion }))

    await fillIn(wrapper, 'Expansion name', 'Sights')
    await submitForm(wrapper)

    await vi.waitFor(() => expect(wrapper.get('form').text()).toContain('Couldn\'t rename the Expansion. Try again.'))
    // A toast takes a moment to appear.
    await vi.dynamicImportSettled()
    await flushPromises()
    expect(announcedErrors()).toEqual(['Couldn\'t rename the Expansion. Try again.'])
  })
})

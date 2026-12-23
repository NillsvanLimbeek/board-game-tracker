import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '@/lib/test-utils/fetch'
import { button } from '@/lib/test-utils/form'
import { hasHeaderPlaceholder, waitForTitle } from '@/lib/test-utils/game-page'
import { stubGamesApi } from '@/lib/test-utils/games-api'
import { goTo, mountPages } from '@/lib/test-utils/mount-pages'
import { currentPath } from '@/lib/test-utils/router'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
  document.body.innerHTML = ''
})

// Hooks run last to first, so this unmounts before the page is emptied above.
enableAutoUnmount(afterEach)

describe('game page', () => {
  it('shows the header of the Game in the URL, without the bottom bar', async () => {
    stubGamesApi(fetchMock, [
      { name: 'Brass' },
      {
        name: 'Cascadia',
        difficulty: 1.8,
        tags: ['Solo'],
      },
    ])
    const wrapper = await mountPages('/games/2')
    await waitForTitle(wrapper, 'Cascadia')

    expect(wrapper.text()).toContain('Solo')
    expect(wrapper.text()).toContain('Difficulty 1.8')
    expect(wrapper.find('nav').exists()).toBe(false)
  })

  it('goes back to the Library when the page was opened directly', async () => {
    stubGamesApi(fetchMock, ['Brass'])
    const wrapper = await mountPages('/games/1')
    await waitForTitle(wrapper, 'Brass')

    await button(wrapper, 'Back').trigger('click')

    expect(await currentPath(wrapper)).toBe('/')
  })

  it('shows a placeholder for the header while the Games load', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    const wrapper = await mountPages('/games/1')

    expect(hasHeaderPlaceholder(wrapper)).toBe(true)
    expect(wrapper.find('h1').exists()).toBe(false)
  })

  it.each(['99', '1x'])('says so when no Game has the id %s, with a way back to the Library', async (id) => {
    stubGamesApi(fetchMock, ['Brass'])
    const wrapper = await mountPages(`/games/${id}`)
    await waitForTitle(wrapper, 'Game not found')
    expect(hasHeaderPlaceholder(wrapper)).toBe(false)

    await button(wrapper, 'Back to the library').trigger('click')

    expect(await currentPath(wrapper)).toBe('/')
  })

  it('looks for a Game missing from the cached Library before saying it isn\'t there', async () => {
    vi.useFakeTimers({
      toFake: ['Date'],
    })
    const api = stubGamesApi(fetchMock, ['Brass'])
    const wrapper = await mountPages('/')
    await vi.waitFor(() => expect(wrapper.text()).toContain('Brass'))
    api.addElsewhere('Cascadia')
    vi.advanceTimersByTime(60_000)

    await goTo(wrapper, '/games/2')

    await waitForTitle(wrapper, 'Cascadia')
  })

  it('shows an error when loading fails, and the Game once trying again works', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'Nope' }, 400))
    const wrapper = await mountPages('/games/1')
    await waitForTitle(wrapper, 'Couldn\'t load this Game')
    expect(hasHeaderPlaceholder(wrapper)).toBe(false)

    stubGamesApi(fetchMock, ['Brass'])
    await button(wrapper, 'Try again').trigger('click')

    await waitForTitle(wrapper, 'Brass')
  })
})

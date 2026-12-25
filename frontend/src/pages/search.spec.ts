import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '@/lib/test-utils/fetch'
import { button } from '@/lib/test-utils/form'
import { skeletonRows } from '@/lib/test-utils/game-list-skeleton'
import { waitForTitle } from '@/lib/test-utils/game-page'
import { stubGamesApi } from '@/lib/test-utils/games-api'
import { libraryLoadError } from '@/lib/test-utils/library-load-error'
import { listedNames, tapRow } from '@/lib/test-utils/mount-dashboard'
import { mountPages } from '@/lib/test-utils/mount-pages'
import { openQuickActions, openSheet, pressEscape, quickActionsSheet } from '@/lib/test-utils/quick-actions'
import { currentUrl, goBack } from '@/lib/test-utils/router'
import { highlights, openSearch, resultsHeading, saysNoMatch, searchButton, searchField, searchFieldHasFocus, typeSearch, viaHighlights, viaLines } from '@/lib/test-utils/search-page'
import { activeChips, chipLabels, hasChipPlaceholders, tapChip } from '@/lib/test-utils/tag-chips'
import { unmountPagesAfterEach } from '@/lib/test-utils/unmount-pages'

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

unmountPagesAfterEach()

describe('search screen', () => {
  it('opens from the bottom bar with an empty, focused field and "All" active', async () => {
    const wrapper = await openSearch(fetchMock, '/')
    await tapChip(wrapper, 'Solo 2')

    await searchButton(wrapper).trigger('click')

    expect(await currentUrl(wrapper)).toBe('/search')
    expect(searchField(wrapper).element.value).toBe('')
    expect(searchFieldHasFocus(wrapper)).toBe(true)
    expect(activeChips(wrapper)).toEqual(['All'])
  })

  it('returns to the dashboard with "Cancel"', async () => {
    const wrapper = await openSearch(fetchMock, '/')
    await searchButton(wrapper).trigger('click')
    await flushPromises()
    await typeSearch(wrapper, 'spirit')

    await button(wrapper, 'Cancel').trigger('click')

    expect(await currentUrl(wrapper)).toBe('/')
  })

  it('returns to the dashboard with "Cancel" when it was opened directly', async () => {
    const wrapper = await openSearch(fetchMock, '/search?q=spirit')

    await button(wrapper, 'Cancel').trigger('click')

    expect(await currentUrl(wrapper)).toBe('/')
  })

  it('shows no results and no message before anything is typed or picked', async () => {
    const wrapper = await openSearch(fetchMock)

    expect(chipLabels(wrapper)).toEqual(['All', 'Co-op 2', 'Solo 2'])
    expect(resultsHeading(wrapper)).toBeUndefined()
    expect(listedNames(wrapper)).toEqual([])
    expect(saysNoMatch(wrapper)).toBe(false)
  })

  it('treats a text of only spaces as empty', async () => {
    const wrapper = await openSearch(fetchMock)

    await typeSearch(wrapper, '  ')

    expect(resultsHeading(wrapper)).toBeUndefined()
    expect(saysNoMatch(wrapper)).toBe(false)
  })
})

describe('search results', () => {
  it('filters as you type, counting the Games and highlighting the matched letters', async () => {
    const wrapper = await openSearch(fetchMock)

    await typeSearch(wrapper, 'sp')
    expect(resultsHeading(wrapper)).toBe('Games · 2')
    expect(listedNames(wrapper)).toEqual(['Spirit Island', 'Wingspan'])
    expect(highlights(wrapper)).toEqual(['Sp', 'sp'])

    await typeSearch(wrapper, 'spirit')
    expect(resultsHeading(wrapper)).toBe('Games · 1')
    expect(listedNames(wrapper)).toEqual(['Spirit Island'])
    expect(highlights(wrapper)).toEqual(['Spirit'])
  })

  it('highlights the matched letters of the Expansion a Game was found through', async () => {
    const wrapper = await openSearch(fetchMock)

    await typeSearch(wrapper, 'jagged')

    expect(listedNames(wrapper)).toEqual(['Spirit Island'])
    expect(highlights(wrapper)).toEqual([])
    expect(viaLines(wrapper)).toEqual(['via Jagged Earth'])
    expect(viaHighlights(wrapper)).toEqual(['Jagged'])
  })

  it('highlights only the name when a Game\'s own name matches along with an Expansion', async () => {
    const wrapper = await openSearch(fetchMock)

    await typeSearch(wrapper, 'spirit jagged')

    expect(highlights(wrapper)).toEqual(['Spirit'])
    expect(viaLines(wrapper)).toEqual([])
  })

  it('narrows the results to the picked Tag, keeping the chips and their full counts', async () => {
    const wrapper = await openSearch(fetchMock)
    await typeSearch(wrapper, 'island')
    expect(listedNames(wrapper)).toHaveLength(2)

    await tapChip(wrapper, 'Solo 2')

    expect(listedNames(wrapper)).toEqual(['Spirit Island'])
    expect(resultsHeading(wrapper)).toBe('Games · 1')
    expect(chipLabels(wrapper)).toEqual(['All', 'Co-op 2', 'Solo 2'])
    expect(activeChips(wrapper)).toEqual(['Solo 2'])
  })

  it('lists every Game with the picked Tag alphabetically without a text', async () => {
    const wrapper = await openSearch(fetchMock)

    await tapChip(wrapper, 'Co-op 2')

    expect(resultsHeading(wrapper)).toBe('Games · 2')
    expect(listedNames(wrapper)).toEqual(['Forbidden Island', 'Spirit Island'])
    expect(highlights(wrapper)).toEqual([])
  })

  it('says when nothing matches, and starts over with "Clear search"', async () => {
    const wrapper = await openSearch(fetchMock)
    await tapChip(wrapper, 'Solo 2')
    await typeSearch(wrapper, 'wingspan')
    searchField(wrapper).element.blur()

    expect(saysNoMatch(wrapper)).toBe(true)
    expect(resultsHeading(wrapper)).toBeUndefined()

    await button(wrapper, 'Clear search').trigger('click')

    expect(await currentUrl(wrapper)).toBe('/search')
    expect(searchField(wrapper).element.value).toBe('')
    expect(activeChips(wrapper)).toEqual(['All'])
    expect(searchFieldHasFocus(wrapper)).toBe(true)
    expect(saysNoMatch(wrapper)).toBe(false)
  })
})

describe('search in the URL', () => {
  it('restores the text, Tag and results from the URL, leaving the field unfocused', async () => {
    const wrapper = await openSearch(fetchMock, '/search?q=island&tag=2')

    expect(searchField(wrapper).element.value).toBe('island')
    expect(activeChips(wrapper)).toEqual(['Solo 2'])
    expect(listedNames(wrapper)).toEqual(['Spirit Island'])
    expect(searchFieldHasFocus(wrapper)).toBe(false)
  })

  it('falls back to "All" for an unknown Tag', async () => {
    const wrapper = await openSearch(fetchMock, '/search?q=island&tag=99')

    expect(activeChips(wrapper)).toEqual(['All'])
    expect(listedNames(wrapper).sort()).toEqual(['Forbidden Island', 'Spirit Island'])
  })

  it('finds the results again when going back from a Game', async () => {
    const wrapper = await openSearch(fetchMock, '/')
    await searchButton(wrapper).trigger('click')
    await flushPromises()
    await typeSearch(wrapper, 'island')
    await tapChip(wrapper, 'Solo 2')
    await tapRow(wrapper, 'Spirit Island')
    await waitForTitle(wrapper, 'Spirit Island')

    await goBack(wrapper)

    expect(await currentUrl(wrapper)).toBe('/search?q=island&tag=2')
    expect(listedNames(wrapper)).toEqual(['Spirit Island'])
  })

  it('leaves search in one step back, whatever was typed and picked', async () => {
    const wrapper = await openSearch(fetchMock, '/')
    await searchButton(wrapper).trigger('click')
    await flushPromises()
    await typeSearch(wrapper, 'i')
    await typeSearch(wrapper, 'is')
    await tapChip(wrapper, 'Solo 2')

    await goBack(wrapper)

    expect(await currentUrl(wrapper)).toBe('/')
  })

  it('keeps the text and Tag while quick actions open and close', async () => {
    const wrapper = await openSearch(fetchMock, '/search?q=island&tag=2')

    await openQuickActions(wrapper, 'Spirit Island')
    expect(openSheet().text()).toContain('Spirit Island')
    expect(await currentUrl(wrapper)).toBe('/search?q=island&tag=2&actions=2')

    await pressEscape()
    expect(quickActionsSheet()).toBeUndefined()
    expect(await currentUrl(wrapper)).toBe('/search?q=island&tag=2')
    expect(listedNames(wrapper)).toEqual(['Spirit Island'])
  })

  it('keeps the text and Tag when closing quick actions that were opened directly', async () => {
    const wrapper = await openSearch(fetchMock, '/search?q=island&tag=2&actions=2')

    await pressEscape()

    expect(await currentUrl(wrapper)).toBe('/search?q=island&tag=2')
  })
})

describe('search without a loaded Library', () => {
  it('shows placeholders instead of "No games match" while the Games load', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    const wrapper = await mountPages('/search?q=xyz')

    expect(saysNoMatch(wrapper)).toBe(false)
    expect(resultsHeading(wrapper)).toBeUndefined()
    expect(skeletonRows(wrapper)).toHaveLength(3)
    expect(hasChipPlaceholders(wrapper)).toBe(true)
  })

  it('shows no placeholder rows while the Games load when there is nothing to search for', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    const wrapper = await mountPages('/search')

    expect(skeletonRows(wrapper)).toHaveLength(0)
  })

  it('shows the load error instead of "No games match", until trying again works', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'Not found' }, 404))
    const wrapper = await mountPages('/search?q=brass')
    await vi.waitFor(() => expect(libraryLoadError(wrapper).exists()).toBe(true))

    expect(saysNoMatch(wrapper)).toBe(false)

    stubGamesApi(fetchMock, ['Brass'])
    await button(wrapper, 'Try again').trigger('click')

    await vi.waitFor(() => expect(listedNames(wrapper)).toEqual(['Brass']))
    expect(libraryLoadError(wrapper).exists()).toBe(false)
  })
})

import { onlineManager } from '@tanstack/vue-query'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '@/lib/test-utils/fetch'
import { button } from '@/lib/test-utils/form'
import { busyLabels, skeletonRows } from '@/lib/test-utils/game-list-skeleton'
import { waitForTitle } from '@/lib/test-utils/game-page'
import { stubGamesApi } from '@/lib/test-utils/games-api'
import { errorDetails, libraryLoadError, untilRetriesFail } from '@/lib/test-utils/library-load-error'
import { addFirstGameButton, emptyLibrary, gamesNamed, hasHeroPlaceholder, heroGame, listedNames, mountDashboard, mountFailedDashboard, mountLoadedDashboard, mountLoadingDashboard, mountWaitingDashboard, tapRow, tileColor, tileColorIn } from '@/lib/test-utils/mount-dashboard'
import { addGameButton, libraryCount } from '@/lib/test-utils/mount-library-header'
import { goTo, mountPages, openGameEarlier } from '@/lib/test-utils/mount-pages'
import { clickInSheet, deleteGame, openQuickActions, openSheet, pressEscape, quickActionsSheet, sheetButton, sheetButtons, sheetTitle } from '@/lib/test-utils/quick-actions'
import { currentPath } from '@/lib/test-utils/router'
import { searchButton } from '@/lib/test-utils/search-page'
import { activeChips, chipLabels, hasChipPlaceholders, TAGGED_GAMES, tapChip } from '@/lib/test-utils/tag-chips'
import { unmountPagesAfterEach } from '@/lib/test-utils/unmount-pages'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  onlineManager.setOnline(true)
  localStorage.clear()
  document.body.innerHTML = ''
})

unmountPagesAfterEach()

describe('dashboard', () => {
  it('lists the Games alphabetically, ignoring case', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia', 'apiary', 'Spirit Island', 'Brass'))

    expect(listedNames(wrapper)).toEqual([
      'apiary',
      'Brass',
      'Cascadia',
      'Spirit Island',
    ])
  })

  it('heads the list with "library" and the number of Games shown', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia', 'Brass', 'Spirit Island'))

    expect(wrapper.find('h1').text()).toBe('library')
    expect(libraryCount(wrapper)).toBe('3 games')
  })

  it('shows each Game with a tile holding its first letter', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('cascadia', 'Spirit Island'))

    const tiles = wrapper.findAll('[data-testid="game-tile"]').map(tile => tile.text())
    expect(tiles).toEqual(['C', 'S'])
  })

  it('gives a Game the same palette colour whatever else is in the Library', async () => {
    const library = gamesNamed('Brass', 'Spirit Island', 'Arkham Horror', 'Cascadia')
    const all = await mountDashboard(fetchMock, library)
    const fewer = await mountDashboard(fetchMock, library.slice(2))

    expect(tileColor(all, 'Cascadia')).toMatch(/^bg-tile-/)
    expect(tileColor(fewer, 'Cascadia')).toBe(tileColor(all, 'Cascadia'))
  })

  it('keeps a Game\'s colour when it is renamed', async () => {
    const [game] = gamesNamed('Cascadia')
    const before = await mountDashboard(fetchMock, [game!])
    const after = await mountDashboard(fetchMock, [
      { ...game!, name: 'Spirit Island' },
    ])

    expect(tileColor(before, 'Cascadia')).toMatch(/^bg-tile-/)
    expect(tileColor(after, 'Spirit Island')).toBe(tileColor(before, 'Cascadia'))
  })

  it('spreads the palette colours over different Games', async () => {
    const names = [
      'Arkham Horror',
      'Brass',
      'Cascadia',
      'Dune',
      'Everdell',
      'Flamme Rouge',
      'Gloomhaven',
      'Hanabi',
    ]
    const wrapper = await mountDashboard(fetchMock, gamesNamed(...names))

    const colors = new Set(names.map(name => tileColor(wrapper, name)))
    expect(colors.size).toBeGreaterThan(1)
  })

  it('invites adding a first Game when the Library is empty', async () => {
    const wrapper = await mountDashboard(fetchMock, [])

    expect(libraryCount(wrapper)).toBe('0 games')
    expect(listedNames(wrapper)).toEqual([])
    const invitation = emptyLibrary(wrapper)
    expect(invitation.get('h2').text()).toBe('Your library is empty')
    expect(invitation.get('p').text()).toBe('Add tonight\'s game. A name is all it takes to start.')
    expect(addFirstGameButton(wrapper).text()).toBe('Add a game')
  })

  it('hides the empty Library\'s icon from screen readers', async () => {
    const wrapper = await mountDashboard(fetchMock, [])

    expect(emptyLibrary(wrapper).get('svg').attributes('aria-hidden')).toBe('true')
  })

  it('does not invite adding a first Game once the Library has Games', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia'))

    expect(emptyLibrary(wrapper).exists()).toBe(false)
  })

  it('does not call the Library empty while it loads', async () => {
    const wrapper = await mountLoadingDashboard(fetchMock)

    expect(emptyLibrary(wrapper).exists()).toBe(false)
  })

  it('does not call the Library empty when it fails to load', async () => {
    const wrapper = await mountFailedDashboard(fetchMock)

    expect(emptyLibrary(wrapper).exists()).toBe(false)
  })

  it('offers adding a Game from the header once the Library has Games', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia'))

    expect(addGameButton(wrapper).exists()).toBe(true)
    expect(addGameButton(wrapper).text()).toBe('Add')
  })

  it('leaves adding a Game to the empty Library\'s invitation, not the header', async () => {
    const wrapper = await mountDashboard(fetchMock, [])

    expect(addGameButton(wrapper).exists()).toBe(false)
  })

  it('offers adding a Game from the header while the Library loads', async () => {
    const wrapper = await mountLoadingDashboard(fetchMock)

    expect(libraryCount(wrapper)).toBeUndefined()
    expect(addGameButton(wrapper).exists()).toBe(true)
  })

  it('offers adding a Game from the header when the Library fails to load', async () => {
    const wrapper = await mountFailedDashboard(fetchMock)

    expect(libraryCount(wrapper)).toBeUndefined()
    expect(addGameButton(wrapper).exists()).toBe(true)
  })

  it('opens a Game\'s page when its row is tapped', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Brass', 'Cascadia'))

    await tapRow(wrapper, 'Cascadia')

    expect(await currentPath(wrapper)).toBe('/games/2')
  })

  it('opens the add page from the header\'s Add button', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia'))

    await addGameButton(wrapper).trigger('click')

    expect(await currentPath(wrapper)).toBe('/games/new')
  })

  it('opens the add page from the empty Library\'s invitation', async () => {
    const wrapper = await mountDashboard(fetchMock, [])

    await addFirstGameButton(wrapper).trigger('click')

    expect(await currentPath(wrapper)).toBe('/games/new')
  })

  it('shows a bottom bar with the current Library tab and no Campaigns tab', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia'))

    const tab = button(wrapper, 'library')
    expect(tab.attributes('href')).toBe('/')
    expect(tab.attributes('aria-current')).toBe('page')
    expect(wrapper.find('nav').text()).not.toContain('Campaigns')
  })

  it('offers searching from the bottom bar, except when the Library is empty', async () => {
    expect(searchButton(await mountDashboard(fetchMock, gamesNamed('Cascadia'))).attributes('href')).toBe('/search')
    expect(searchButton(await mountDashboard(fetchMock, [])).exists()).toBe(false)
  })
})

describe('library load error', () => {
  it('replaces the Library with the API\'s status and message when the API fails', async () => {
    fetchMock.mockImplementation(async () => jsonResponse({ error: 'Internal server error' }, 500))
    const wrapper = await untilRetriesFail(() => mountPages('/'))

    expect(libraryLoadError(wrapper).get('h2').text()).toBe('Couldn\'t load your library')
    expect(errorDetails(wrapper)).toEqual(['GET /api/games · 500', 'Internal server error'])
    expect(libraryLoadError(wrapper).get('svg').attributes('aria-hidden')).toBe('true')
    expect(libraryCount(wrapper)).toBeUndefined()
    expect(listedNames(wrapper)).toEqual([])
    expect(emptyLibrary(wrapper).exists()).toBe(false)
    expect(wrapper.find('nav').exists()).toBe(true)
  })

  it('shows the error\'s name and message when the API can\'t be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    const wrapper = await untilRetriesFail(() => mountPages('/'))

    expect(errorDetails(wrapper)).toEqual([
      'FetchError',
      '[GET] "/api/games": <no response> Failed to fetch',
    ])
  })

  it('makes way for the Games once trying again works', async () => {
    const wrapper = await mountFailedDashboard(fetchMock)

    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    await button(wrapper, 'Try again').trigger('click')

    await vi.waitFor(() => expect(listedNames(wrapper)).toEqual(['Brass', 'Cascadia']))
    expect(libraryLoadError(wrapper).exists()).toBe(false)
    expect(libraryCount(wrapper)).toBe('2 games')
  })

  it('makes way for the empty Library when trying again finds no Games', async () => {
    const wrapper = await mountFailedDashboard(fetchMock)

    stubGamesApi(fetchMock)
    await button(wrapper, 'Try again').trigger('click')

    await vi.waitFor(() => expect(libraryCount(wrapper)).toBe('0 games'))
    expect(libraryLoadError(wrapper).exists()).toBe(false)
    expect(addFirstGameButton(wrapper).exists()).toBe(true)
  })

  it('comes back when trying again without a connection, until there is one', async () => {
    const wrapper = await mountFailedDashboard(fetchMock)
    onlineManager.setOnline(false)
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await untilRetriesFail(() => button(wrapper, 'Try again').trigger('click'))

    expect(errorDetails(wrapper)[0]).toBe('FetchError')

    stubGamesApi(fetchMock, ['Brass'])
    onlineManager.setOnline(true)

    await vi.waitFor(() => expect(listedNames(wrapper)).toEqual(['Brass']))
    expect(libraryLoadError(wrapper).exists()).toBe(false)
  })

  it('stays away when refetching fails with the Games already loaded', async () => {
    vi.useFakeTimers({
      toFake: ['Date'],
    })
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Brass', 'Cascadia'))
    fetchMock.mockClear()
    fetchMock.mockResolvedValue(jsonResponse({ error: 'Not found' }, 404))

    vi.advanceTimersByTime(60_000)
    window.dispatchEvent(new Event('visibilitychange'))
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce())
    await flushPromises()

    expect(libraryLoadError(wrapper).exists()).toBe(false)
    expect(listedNames(wrapper)).toEqual(['Brass', 'Cascadia'])
    expect(libraryCount(wrapper)).toBe('2 games')
  })
})

describe('hero card', () => {
  it('is absent while no Game has been opened on this device', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Brass'))

    expect(heroGame(wrapper)).toBeUndefined()
  })

  it('shows the Game opened last, which stays in the list and the count', async () => {
    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await mountPages('/games/1')
    await waitForTitle(wrapper, 'Brass')
    await goTo(wrapper, '/games/2')
    await waitForTitle(wrapper, 'Cascadia')

    await goTo(wrapper, '/')

    expect(heroGame(wrapper)).toBe('Cascadia')
    expect(listedNames(wrapper)).toEqual(['Brass', 'Cascadia'])
    expect(libraryCount(wrapper)).toBe('2 games')
  })

  it('opens the Game\'s page', async () => {
    await openGameEarlier(fetchMock)
    const wrapper = await mountLoadedDashboard()

    await button(wrapper, 'Open game').trigger('click')

    expect(await currentPath(wrapper)).toBe('/games/1')
  })

  it('keeps the last Game that exists when an unknown one is opened', async () => {
    await openGameEarlier(fetchMock)
    const wrapper = await mountPages('/games/99')
    await waitForTitle(wrapper, 'Game not found')

    await goTo(wrapper, '/')

    expect(heroGame(wrapper)).toBe('Brass')
  })

  it('stays when filtering by a Tag the Game doesn\'t carry', async () => {
    await openGameEarlier(fetchMock)
    stubGamesApi(fetchMock, [
      { name: 'Brass' },
      {
        name: 'Cascadia',
        tags: ['Solo'],
      },
    ])
    const wrapper = await mountLoadedDashboard()

    await tapChip(wrapper, 'Solo 1')

    expect(listedNames(wrapper)).toEqual(['Cascadia'])
    expect(heroGame(wrapper)).toBe('Brass')
  })

  it('disappears when the Game is deleted', async () => {
    await openGameEarlier(fetchMock)
    const wrapper = await mountLoadedDashboard()
    expect(heroGame(wrapper)).toBe('Brass')

    await deleteGame(wrapper, 'Brass')

    await vi.waitFor(() => expect(heroGame(wrapper)).toBeUndefined())
  })

  it('has a placeholder while the Library loads, if a Game was opened before', async () => {
    expect(hasHeroPlaceholder(await mountLoadingDashboard(fetchMock))).toBe(false)

    await openGameEarlier(fetchMock)
    expect(hasHeroPlaceholder(await mountLoadedDashboard())).toBe(false)
    expect(hasHeroPlaceholder(await mountLoadingDashboard(fetchMock))).toBe(true)
  })

  it('has no placeholder when the Library fails to load', async () => {
    await openGameEarlier(fetchMock)

    expect(hasHeroPlaceholder(await mountFailedDashboard(fetchMock))).toBe(false)
  })
})

describe('tag chips', () => {
  it('shows "All", then every Tag in use alphabetically with its number of Games', async () => {
    const wrapper = await mountDashboard(fetchMock, TAGGED_GAMES)

    expect(chipLabels(wrapper)).toEqual([
      'All',
      'Co-op 2',
      'co-operative 1',
      'Solo 2',
    ])
    expect(activeChips(wrapper)).toEqual(['All'])
  })

  it('filters the list and the header count to the Games carrying the tapped Tag', async () => {
    const wrapper = await mountDashboard(fetchMock, TAGGED_GAMES)

    await tapChip(wrapper, 'Co-op 2')

    expect(listedNames(wrapper)).toEqual(['Hanabi', 'Spirit Island'])
    expect(libraryCount(wrapper)).toBe('2 games')
    expect(activeChips(wrapper)).toEqual(['Co-op 2'])
    expect(chipLabels(wrapper)).toEqual([
      'All',
      'Co-op 2',
      'co-operative 1',
      'Solo 2',
    ])
  })

  it('filters by one Tag at a time', async () => {
    const wrapper = await mountDashboard(fetchMock, TAGGED_GAMES)

    await tapChip(wrapper, 'Co-op 2')
    await tapChip(wrapper, 'Solo 2')

    expect(listedNames(wrapper)).toEqual(['Cascadia', 'Spirit Island'])
    expect(activeChips(wrapper)).toEqual(['Solo 2'])
  })

  it('shows every Game again when "All" is tapped', async () => {
    const wrapper = await mountDashboard(fetchMock, TAGGED_GAMES)

    await tapChip(wrapper, 'Co-op 2')
    await tapChip(wrapper, 'All')

    expect(listedNames(wrapper)).toEqual([
      'Brass',
      'Cascadia',
      'Hanabi',
      'Spirit Island',
    ])
    expect(libraryCount(wrapper)).toBe('4 games')
  })

  it('drops the chip and shows every Game when the last Game carrying the active Tag is deleted', async () => {
    stubGamesApi(fetchMock, [
      { name: 'Brass' },
      {
        name: 'Cascadia',
        tags: ['Solo'],
      },
    ])
    const wrapper = await mountLoadedDashboard()
    await tapChip(wrapper, 'Solo 1')

    await deleteGame(wrapper, 'Cascadia')

    await vi.waitFor(() => expect(chipLabels(wrapper)).toEqual(['All']))
    expect(activeChips(wrapper)).toEqual(['All'])
    expect(listedNames(wrapper)).toEqual(['Brass'])
  })

  it('shows placeholders for the chips only while the Library loads', async () => {
    const loading = await mountLoadingDashboard(fetchMock)
    expect(hasChipPlaceholders(loading)).toBe(true)
    expect(chipLabels(loading)).toEqual([])

    const loaded = await mountDashboard(fetchMock, TAGGED_GAMES)
    expect(hasChipPlaceholders(loaded)).toBe(false)
  })

  it('shows neither chips nor placeholders when the Library is empty or fails to load', async () => {
    const empty = await mountDashboard(fetchMock, [])
    expect(chipLabels(empty)).toEqual([])
    expect(hasChipPlaceholders(empty)).toBe(false)

    const failed = await mountFailedDashboard(fetchMock)
    expect(chipLabels(failed)).toEqual([])
    expect(hasChipPlaceholders(failed)).toBe(false)
  })
})

describe('loading the Library', () => {
  it('shows three skeleton rows until the Games arrive, then the list', async () => {
    const { wrapper, answer } = await mountWaitingDashboard(fetchMock)

    expect(skeletonRows(wrapper)).toHaveLength(3)
    expect(wrapper.get('h1').text()).toBe('library')
    expect(libraryCount(wrapper)).toBeUndefined()
    expect(emptyLibrary(wrapper).exists()).toBe(false)
    expect(listedNames(wrapper)).toEqual([])
    expect(wrapper.find('main ul').exists()).toBe(false)

    await answer(gamesNamed('Cascadia', 'Brass'))

    expect(skeletonRows(wrapper)).toHaveLength(0)
    expect(listedNames(wrapper)).toEqual(['Brass', 'Cascadia'])
  })

  it('makes way for the invitation when the Library turns out empty', async () => {
    const { wrapper, answer } = await mountWaitingDashboard(fetchMock)

    await answer([])

    expect(skeletonRows(wrapper)).toHaveLength(0)
    expect(addFirstGameButton(wrapper).exists()).toBe(true)
  })

  it('tells assistive tech once that the Games are loading, whatever placeholders are shown', async () => {
    await openGameEarlier(fetchMock)
    const { wrapper, answer } = await mountWaitingDashboard(fetchMock)

    expect(hasHeroPlaceholder(wrapper)).toBe(true)
    expect(hasChipPlaceholders(wrapper)).toBe(true)
    expect(busyLabels(wrapper)).toEqual(['Loading games'])

    await answer(gamesNamed('Brass'))

    expect(busyLabels(wrapper)).toEqual([])
  })
})

describe('quick actions sheet', () => {
  it('opens from a Game\'s "⋯" button with that Game above its actions', async () => {
    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await mountLoadedDashboard()
    expect(quickActionsSheet()).toBeUndefined()

    await openQuickActions(wrapper, 'Cascadia')

    const highlighted = openSheet().get('[data-testid="highlighted-game"]')
    expect(highlighted.text()).toContain('Cascadia')
    expect(highlighted.get('[data-testid="game-tile"]').text()).toBe('C')
    expect(sheetButtons()).toEqual(['Edit game', 'Delete game'])
  })

  it('highlights the Game in its tile colour', async () => {
    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await mountLoadedDashboard()

    await openQuickActions(wrapper, 'Cascadia')

    const color = tileColor(wrapper, 'Cascadia')!
    const highlighted = openSheet().get('[data-testid="highlighted-game"]')
    expect(tileColorIn(highlighted)).toBe(color)
    expect(highlighted.classes()).toContain(color.replace('bg-', 'border-'))
  })

  it('stays closed when the rest of the row is tapped', async () => {
    stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountLoadedDashboard()

    await wrapper.get('[data-testid="game-row"]').trigger('click')
    await wrapper.get('[data-testid="game-name"]').trigger('click')
    await flushPromises()

    expect(quickActionsSheet()).toBeUndefined()
  })

  it('closes with Escape, staying on the dashboard, and can be opened again', async () => {
    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await mountLoadedDashboard()

    await openQuickActions(wrapper, 'Cascadia')
    await pressEscape()
    expect(quickActionsSheet()).toBeUndefined()
    expect(await currentPath(wrapper)).toBe('/')

    await openQuickActions(wrapper, 'Brass')
    expect(openSheet().text()).toContain('Brass')
  })

  it('closes when going back, staying on the dashboard', async () => {
    stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountLoadedDashboard()

    await openQuickActions(wrapper, 'Cascadia')
    wrapper.vm.$router.back()
    await flushPromises()

    expect(quickActionsSheet()).toBeUndefined()
    expect(await currentPath(wrapper)).toBe('/')
  })

  it('asks for confirmation inside the sheet before deleting', async () => {
    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await mountLoadedDashboard()

    await openQuickActions(wrapper, 'Cascadia')
    await clickInSheet('Delete game')

    expect(sheetTitle()).toBe('Delete Cascadia?')
    expect(openSheet().get('[data-slot="description"]').text()).toBe('This can\'t be undone.')
    expect(sheetButtons()).toEqual(['Delete game', 'Cancel'])
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(1)
    expect(listedNames(wrapper)).toEqual(['Brass', 'Cascadia'])
  })

  it('returns to the actions when cancelling, leaving the Game in place', async () => {
    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await mountLoadedDashboard()

    await openQuickActions(wrapper, 'Cascadia')
    await clickInSheet('Delete game')
    await clickInSheet('Cancel')

    expect(sheetButtons()).toEqual(['Edit game', 'Delete game'])
    expect(sheetTitle()).toBe('Quick actions for Cascadia')
    expect(listedNames(wrapper)).toEqual(['Brass', 'Cascadia'])
  })

  it('starts from the actions again when reopened after leaving a confirmation', async () => {
    stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountLoadedDashboard()

    await openQuickActions(wrapper, 'Cascadia')
    await clickInSheet('Delete game')
    await pressEscape()
    await openQuickActions(wrapper, 'Cascadia')

    expect(sheetButtons()).toEqual(['Edit game', 'Delete game'])
  })

  it('deletes the Game once confirmed, updating the list and count', async () => {
    stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await mountLoadedDashboard()

    await deleteGame(wrapper, 'Cascadia')

    await vi.waitFor(() => expect(quickActionsSheet()).toBeUndefined())
    expect(listedNames(wrapper)).toEqual(['Brass'])
    expect(libraryCount(wrapper)).toBe('1 game')
    expect(await currentPath(wrapper)).toBe('/')
  })

  it('shows the empty Library after deleting the last Game', async () => {
    stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountLoadedDashboard()

    await deleteGame(wrapper, 'Cascadia')

    await vi.waitFor(() => expect(libraryCount(wrapper)).toBe('0 games'))
    expect(addFirstGameButton(wrapper).exists()).toBe(true)
  })

  it('can\'t be closed while the Game is being deleted', async () => {
    const api = stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const answerDeletes = api.holdDeletes()
    const wrapper = await mountLoadedDashboard()

    await deleteGame(wrapper, 'Cascadia')

    const deleteButton = sheetButton('Delete game')
    expect(deleteButton.attributes('aria-busy')).toBe('true')
    expect(deleteButton.attributes()).toHaveProperty('disabled')
    expect(sheetButton('Cancel').attributes()).toHaveProperty('disabled')
    await pressEscape()
    wrapper.vm.$router.back()
    await flushPromises()
    expect(sheetTitle()).toBe('Delete Cascadia?')

    answerDeletes()
    await vi.waitFor(() => expect(quickActionsSheet()).toBeUndefined())
    expect(listedNames(wrapper)).toEqual(['Brass'])
  })

  it('stays open while deleting when a refetch no longer lists the Game', async () => {
    vi.useFakeTimers({
      toFake: ['Date'],
    })
    const api = stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const answerDeletes = api.holdDeletes()
    const wrapper = await mountLoadedDashboard()
    await deleteGame(wrapper, 'Cascadia')

    api.deleteElsewhere('Cascadia')
    api.failNextDelete()
    vi.advanceTimersByTime(60_000)
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('visibilitychange'))
    await vi.waitFor(() => expect(listedNames(wrapper)).toEqual(['Brass']))
    expect(sheetTitle()).toBe('Delete Cascadia?')

    answerDeletes()
    await vi.waitFor(() => expect(quickActionsSheet()).toBeUndefined())
    await openQuickActions(wrapper, 'Brass')
    expect(openSheet().text()).toContain('Brass')
  })

  it('shows an error when deleting fails, and can be retried', async () => {
    const api = stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    api.failNextDelete()
    const wrapper = await mountLoadedDashboard()

    await deleteGame(wrapper, 'Cascadia')

    await vi.waitFor(() => expect(openSheet().get('[role="alert"]').text()).toBe('Couldn\'t delete the Game. Try again.'))
    expect(openSheet().text()).not.toContain('This can\'t be undone.')
    expect(listedNames(wrapper)).toEqual(['Brass', 'Cascadia'])

    await clickInSheet('Delete game')

    await vi.waitFor(() => expect(quickActionsSheet()).toBeUndefined())
    expect(listedNames(wrapper)).toEqual(['Brass'])
  })

  it('shows the error right away without a connection, instead of waiting for one', async () => {
    stubGamesApi(fetchMock, ['Cascadia'])
    const wrapper = await mountLoadedDashboard()
    await openQuickActions(wrapper, 'Cascadia')
    await clickInSheet('Delete game')

    onlineManager.setOnline(false)
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await clickInSheet('Delete game')

    await vi.waitFor(() => expect(openSheet().find('[role="alert"]').exists()).toBe(true))
  })

  it('counts a Game already deleted elsewhere as deleted, and refreshes the list', async () => {
    const api = stubGamesApi(fetchMock, ['Brass', 'Cascadia'])
    const wrapper = await mountLoadedDashboard()
    api.deleteElsewhere('Cascadia')
    api.addElsewhere('Dune')

    await deleteGame(wrapper, 'Cascadia')

    await vi.waitFor(() => expect(quickActionsSheet()).toBeUndefined())
    await vi.waitFor(() => expect(listedNames(wrapper)).toEqual(['Brass', 'Dune']))
  })
})

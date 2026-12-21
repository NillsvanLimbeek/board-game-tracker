import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addFirstGameButton, gamesNamed, listedNames, mountDashboard, mountFailedDashboard, mountLoadingDashboard, tileColor } from '@/lib/test-utils/mount-dashboard'
import { addGameButton, libraryCount } from '@/lib/test-utils/mount-library-header'
import { currentPath } from '@/lib/test-utils/router'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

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
    const first = await mountDashboard(fetchMock, gamesNamed('Cascadia', 'Spirit Island'))
    const second = await mountDashboard(fetchMock, gamesNamed('Brass', 'Spirit Island', 'Arkham Horror', 'Cascadia'))

    expect(tileColor(first, 'Cascadia')).toMatch(/^bg-tile-/)
    expect(tileColor(first, 'Spirit Island')).toMatch(/^bg-tile-/)
    expect(tileColor(second, 'Cascadia')).toBe(tileColor(first, 'Cascadia'))
    expect(tileColor(second, 'Spirit Island')).toBe(tileColor(first, 'Spirit Island'))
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
    expect(addFirstGameButton(wrapper).exists()).toBe(true)
  })

  it('does not invite adding a first Game once the Library has Games', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia'))

    expect(wrapper.text()).not.toContain('Add your first game')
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

    const tabs = wrapper.findAll('nav a')
    expect(tabs.map(tab => tab.text())).toEqual(['library'])
    expect(tabs[0]!.attributes('href')).toBe('/')
    expect(tabs[0]!.attributes('aria-current')).toBe('page')
    expect(wrapper.find('nav').text()).not.toContain('Campaigns')
  })
})

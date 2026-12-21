import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { gamesNamed, listedNames, mountDashboard, tileColor } from './utils/mount-dashboard'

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

  it('heads the list with "Library" and the number of Games shown', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia', 'Brass', 'Spirit Island'))

    expect(wrapper.find('h1').text()).toBe('Library')
    expect(wrapper.find('[data-testid="library-count"]').text()).toBe('3 games')
  })

  it('counts a single Game as "1 game"', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia'))

    expect(wrapper.find('[data-testid="library-count"]').text()).toBe('1 game')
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

    expect(wrapper.find('[data-testid="library-count"]').text()).toBe('0 games')
    expect(wrapper.findAll('[data-testid="game-row"]')).toHaveLength(0)
    expect(wrapper.find('button').text()).toBe('Add your first game')
  })

  it('does not invite adding a first Game once the Library has Games', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia'))

    expect(wrapper.text()).not.toContain('Add your first game')
  })

  it('shows a bottom bar with the current Library tab and no Campaigns tab', async () => {
    const wrapper = await mountDashboard(fetchMock, gamesNamed('Cascadia'))

    const tabs = wrapper.findAll('nav a')
    expect(tabs.map(tab => tab.text())).toEqual(['Library'])
    expect(tabs[0]!.attributes('href')).toBe('/')
    expect(tabs[0]!.attributes('aria-current')).toBe('page')
    expect(wrapper.find('nav').text()).not.toContain('Campaigns')
  })
})

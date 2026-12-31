import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '@/lib/test-utils/fetch'
import { button } from '@/lib/test-utils/form'
import { hasHeaderPlaceholder, waitForTitle } from '@/lib/test-utils/game-page'
import { stubGamesApi } from '@/lib/test-utils/games-api'
import { mountPages } from '@/lib/test-utils/mount-pages'
import { currentPath, goTo } from '@/lib/test-utils/router'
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

  it('links to the Condensed rules with their number of Sections', async () => {
    stubGamesApi(fetchMock, [
      {
        name: 'Wingspan',
        sections: [
          { heading: 'Setup', text: 'Deal 5 bird cards.' },
          { heading: 'End', text: '' },
        ],
      },
    ])
    const wrapper = await mountPages('/games/1')
    await waitForTitle(wrapper, 'Wingspan')

    const card = wrapper.get('a[href="/games/1/condensed-rules"]')
    expect(card.text()).toContain('Condensed rules')
    expect(card.text()).toMatch(/2 sections$/)
    expect(card.classes()).toContain('bg-game')
  })

  it('counts only the Sections that aren\'t hidden on the card', async () => {
    stubGamesApi(fetchMock, [
      {
        name: 'Wingspan',
        expansions: [
          { name: 'Oceania', active: false },
        ],
        sections: [
          { heading: 'Setup', text: '' },
          { heading: 'Nectar', text: '', expansion: 'Oceania' },
        ],
      },
    ])
    const wrapper = await mountPages('/games/1')
    await waitForTitle(wrapper, 'Wingspan')

    expect(wrapper.get('a[href="/games/1/condensed-rules"]').text()).toMatch(/1 section$/)
  })

  it.each([
    [2, '1 section · 2 house rules inside'],
    [1, '1 section · 1 house rule inside'],
    [0, '1 section'],
  ])('counts only the House rules that apply on the Condensed rules card, such as %i', async (applyingCount, label) => {
    stubGamesApi(fetchMock, [
      {
        name: 'Wingspan',
        expansions: [
          { name: 'Oceania', active: false },
        ],
        sections: [
          { heading: 'Setup', text: '' },
          { heading: 'Nectar', text: '', expansion: 'Oceania' },
        ],
        houseRules: [
          { text: 'No snacks.', active: applyingCount > 0 },
          { text: 'Deal six cards.', active: applyingCount > 1, section: 'Setup' },
          { text: 'Skip nectar.', active: true, section: 'Nectar' },
          { text: 'Lay an egg.', active: true, expansion: 'Oceania' },
        ],
      },
    ])
    const wrapper = await mountPages('/games/1')
    await waitForTitle(wrapper, 'Wingspan')

    expect(wrapper.get('a[href="/games/1/condensed-rules"]').text()).toBe(`Condensed rules${label}`)
  })

  it('keeps the card filled in when every Section is hidden, and says so', async () => {
    stubGamesApi(fetchMock, [
      {
        name: 'Wingspan',
        expansions: [
          { name: 'Oceania', active: false },
        ],
        sections: [
          { heading: 'Nectar', text: '', expansion: 'Oceania' },
          { heading: 'Scoring', text: '', expansion: 'Oceania' },
        ],
      },
    ])
    const wrapper = await mountPages('/games/1')
    await waitForTitle(wrapper, 'Wingspan')

    const card = wrapper.get('a[href="/games/1/condensed-rules"]')
    expect(card.text()).toMatch(/2 sections · all hidden$/)
    expect(card.classes()).toContain('bg-game')
  })

  it('invites to start the Condensed rules of a Game without any', async () => {
    stubGamesApi(fetchMock, ['Wingspan'])
    const wrapper = await mountPages('/games/1')
    await waitForTitle(wrapper, 'Wingspan')

    const card = wrapper.get('a[href="/games/1/condensed-rules"]')
    expect(card.text()).toContain('No condensed rules yet')
    expect(card.classes()).toContain('border-game')
    expect(card.classes()).not.toContain('bg-game')
  })

  it.each([
    [2, '2 apply right now'],
    [1, '1 applies right now'],
    [0, 'None apply right now'],
  ])('counts only the House rules that apply on the card, such as %i', async (applyingCount, label) => {
    stubGamesApi(fetchMock, [
      {
        name: 'Wingspan',
        expansions: [
          { name: 'Oceania', active: false },
        ],
        sections: [
          { heading: 'Setup', text: '' },
          { heading: 'Nectar', text: '', expansion: 'Oceania' },
        ],
        houseRules: [
          { text: 'No snacks.', active: applyingCount > 0 },
          { text: 'Deal six cards.', active: applyingCount > 1, section: 'Setup' },
          { text: 'Skip nectar.', active: true, section: 'Nectar' },
          { text: 'Lay an egg.', active: true, expansion: 'Oceania' },
          { text: 'Play twice.', active: false },
        ],
      },
    ])
    const wrapper = await mountPages('/games/1')
    await waitForTitle(wrapper, 'Wingspan')

    expect(wrapper.get('a[href="/games/1/house-rules"]').text()).toBe(`House rules${label}`)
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

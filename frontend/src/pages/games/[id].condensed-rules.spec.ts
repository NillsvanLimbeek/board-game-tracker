import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expansionLabels, openCondensedRules, sectionText, textsOf } from '@/lib/test-utils/condensed-rules'
import { jsonResponse } from '@/lib/test-utils/fetch'
import { button } from '@/lib/test-utils/form'
import { waitForTitle } from '@/lib/test-utils/game-page'
import { stubGamesApi } from '@/lib/test-utils/games-api'
import { mountPages } from '@/lib/test-utils/mount-pages'
import { currentPath } from '@/lib/test-utils/router'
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

describe('condensed rules page', () => {
  it('shows every Section in order, with a chip for each', async () => {
    const wrapper = await openCondensedRules(fetchMock, {
      Setup: 'Deal 5 bird cards.',
      Birds: 'Play a bird.',
      Scoring: 'Most points wins.',
    })

    expect(textsOf(wrapper, 'h2')).toEqual(['Setup', 'Birds', 'Scoring'])
    expect(textsOf(wrapper, 'nav button')).toEqual(['Setup', 'Birds', 'Scoring'])
    expect(sectionText(wrapper, 'Birds').text()).toBe('Play a bird.')
    expect(wrapper.text()).toContain('3 sections')
    expect(wrapper.text()).not.toContain('still empty')
  })

  it('shows bold, italic and lists', async () => {
    const wrapper = await openCondensedRules(fetchMock, {
      'Setup': '- Deal **5 bird cards**\n- Pay *1 food* for each',
      'A turn': '1. Pick a habitat\n2. Take the action',
    })

    const setup = sectionText(wrapper, 'Setup')
    expect(textsOf(setup, 'ul > li')).toEqual(['Deal 5 bird cards', 'Pay 1 food for each'])
    expect(textsOf(setup, 'strong')).toEqual(['5 bird cards'])
    expect(textsOf(setup, 'em')).toEqual(['1 food'])
    expect(textsOf(sectionText(wrapper, 'A turn'), 'ol > li')).toEqual(['Pick a habitat', 'Take the action'])
  })

  it('shows HTML in a text as it was typed', async () => {
    const wrapper = await openCondensedRules(fetchMock, {
      Setup: 'Hand size <b>5</b> & <img src=x onerror=alert(1)>',
    })

    const setup = sectionText(wrapper, 'Setup')
    expect(setup.text()).toBe('Hand size <b>5</b> & <img src=x onerror=alert(1)>')
    expect(setup.find('b, img').exists()).toBe(false)
  })

  it('counts the Sections without text', async () => {
    const wrapper = await openCondensedRules(fetchMock, {
      'Setup': 'Deal 5 bird cards.',
      'A turn': '',
      'End': ' \n',
    })

    expect(wrapper.text()).toContain('3 sections · 2 still empty')
  })

  it('shows a Section without text with a faint heading and an outlined chip', async () => {
    const wrapper = await openCondensedRules(fetchMock, { Setup: 'Deal 5 bird cards.', Birds: '', End: 'Count points.' })

    const [setup, birds] = wrapper.findAll('h2')
    expect(setup!.classes()).toContain('text-game')
    expect(birds!.classes()).toContain('text-muted/40')
    const chips = wrapper.findAll('nav button')
    expect(chips.map(chip => chip.classes().includes('ring-2'))).toEqual([false, true, false])
  })

  it('offers to add text to a Section without any, on its edit screen', async () => {
    const wrapper = await openCondensedRules(fetchMock, { Setup: 'Deal 5 bird cards.', Birds: ' ' })

    expect(button(wrapper, 'Add text to Birds').attributes('href')).toBe('/games/1/condensed-rules/2')
    expect(wrapper.find('[aria-label="Add text to Setup"]').exists()).toBe(false)
    expect(button(wrapper, 'Edit Setup').attributes('href')).toBe('/games/1/condensed-rules/1')
    expect(button(wrapper, 'Edit Birds').attributes('href')).toBe('/games/1/condensed-rules/2')
  })

  it('offers to add and arrange Sections in the header once the Game has any', async () => {
    const started = await openCondensedRules(fetchMock, { Setup: '' })
    expect(button(started, 'Add section').attributes('href')).toBe('/games/1/condensed-rules/new')
    expect(button(started, 'Arrange sections').attributes('href')).toBe('/games/1/condensed-rules/arrange')
    started.unmount()

    const empty = await openCondensedRules(fetchMock, {})
    expect(empty.find('[aria-label="Add section"]').exists()).toBe(false)
    expect(empty.find('[aria-label="Arrange sections"]').exists()).toBe(false)
    expect(empty.get('a[href="/games/1/condensed-rules/new"]').text()).toContain('Start empty')
  })

  it('labels a Section with its Expansion, and leaves the base game\'s without', async () => {
    stubGamesApi(fetchMock, [
      {
        name: 'Wingspan',
        expansions: ['Oceania', 'Asia'],
        sections: [
          { heading: 'Setup', text: 'Deal 5 bird cards.' },
          { heading: 'Nectar', text: '', expansion: 'Oceania' },
          { heading: 'Duet', text: 'Share a map.', expansion: 'Asia' },
        ],
      },
    ])
    const wrapper = await mountPages('/games/1/condensed-rules')
    await waitForTitle(wrapper, 'Wingspan')

    expect(expansionLabels(wrapper)).toEqual({
      Setup: [],
      Nectar: ['Oceania'],
      Duet: ['Asia'],
    })
  })

  it('goes back to the Game page when the page was opened directly', async () => {
    const wrapper = await openCondensedRules(fetchMock, { Setup: '' })

    await button(wrapper, 'Back').trigger('click')

    expect(await currentPath(wrapper)).toBe('/games/1')
  })

  it('says so when no Game has the id', async () => {
    stubGamesApi(fetchMock, ['Brass'])
    const wrapper = await mountPages('/games/99/condensed-rules')

    await waitForTitle(wrapper, 'Game not found')
  })

  it('offers to try again when the Games can\'t be loaded', async () => {
    fetchMock.mockImplementation(async () => jsonResponse({ error: 'Nope' }, 400))
    const wrapper = await mountPages('/games/1/condensed-rules')
    await waitForTitle(wrapper, 'Couldn\'t load this Game')

    stubGamesApi(fetchMock, ['Brass'])
    await button(wrapper, 'Try again').trigger('click')

    await waitForTitle(wrapper, 'Brass')
  })
})

import { describe, expect, it } from 'vitest'
import { button } from '@/lib/test-utils/form'
import { gameWith } from '@/lib/test-utils/games'
import { bannerColor, coin, mountGameHeader, pills } from '@/lib/test-utils/mount-banner'

describe('game header', () => {
  it('heads the page with the Game\'s name', () => {
    const wrapper = mountGameHeader(gameWith({ name: 'Too Many Bones' }))

    expect(wrapper.get('h1').text()).toBe('Too Many Bones')
  })

  it('shows the Game\'s initial on a coin that assistive tech skips', () => {
    const wrapper = mountGameHeader(gameWith({ name: 'cascadia' }))

    expect(coin(wrapper).text()).toBe('C')
    expect(coin(wrapper).attributes('aria-hidden')).toBe('true')
  })

  it('is drawn in the Game\'s tile colour', () => {
    expect(bannerColor(mountGameHeader(gameWith({ id: 1 })))).toBe('var(--color-tile-blue)')
    expect(bannerColor(mountGameHeader(gameWith({ id: 4 })))).toBe('var(--color-tile-orange)')
  })

  it('shows every Tag alphabetically, ignoring case, all in the same style', () => {
    const wrapper = mountGameHeader(gameWith({
      tags: [
        { id: 1, name: 'Solo' },
        { id: 2, name: 'co-op' },
        { id: 3, name: 'Campaign' },
      ],
    }))

    expect(pills(wrapper).map(pill => pill.text())).toEqual(['Campaign', 'co-op', 'Solo'])
    expect(new Set(pills(wrapper).map(pill => pill.attributes('class'))).size).toBe(1)
  })

  it('shows no pills for a Game without Tags', () => {
    const wrapper = mountGameHeader(gameWith({ tags: [] }))

    expect(pills(wrapper)).toHaveLength(0)
  })

  it.each([
    [1, 4, '1–4 players'],
    [2, 2, '2 players'],
    [1, 1, 'Solo'],
  ])('shows a player count from %d to %d as "%s"', (minPlayers, maxPlayers, label) => {
    const wrapper = mountGameHeader(gameWith({ minPlayers, maxPlayers }))

    expect(wrapper.get('[data-testid="banner-subtitle"]').text()).toBe(label)
  })

  it('shows the player count before the Difficulty', () => {
    const wrapper = mountGameHeader(gameWith({ minPlayers: 1, maxPlayers: 4, difficulty: 2.4 }))

    expect(wrapper.get('[data-testid="banner-subtitle"]').text()).toBe('1–4 players · Difficulty 2.4')
  })

  it('shows only the Difficulty without a player count', () => {
    const wrapper = mountGameHeader(gameWith({ difficulty: 2.4 }))

    expect(wrapper.get('[data-testid="banner-subtitle"]').text()).toBe('Difficulty 2.4')
  })

  it('has no subtitle without a player count and a Difficulty', () => {
    const wrapper = mountGameHeader(gameWith())

    expect(wrapper.find('[data-testid="banner-subtitle"]').exists()).toBe(false)
  })

  it('leaves going back to the page', async () => {
    const wrapper = mountGameHeader(gameWith())

    await button(wrapper, 'Back').trigger('click')

    expect(wrapper.emitted('back')).toHaveLength(1)
  })

  it('links to the page for editing the Game', () => {
    const wrapper = mountGameHeader(gameWith({ id: 7 }))

    expect(button(wrapper, 'Edit game').attributes('href')).toBe('/games/7/edit')
  })
})

import { describe, expect, it } from 'vitest'
import { button } from '@/lib/test-utils/form'
import { gameWith, gameWithCondensedRules } from '@/lib/test-utils/games'
import { bannerColor, coin, mountHeroCard, pills } from '@/lib/test-utils/mount-banner'
import { currentPath, goBack } from '@/lib/test-utils/router'

describe('hero card', () => {
  it('shows the last-opened Game\'s name', async () => {
    const wrapper = await mountHeroCard(gameWith({ name: 'Too Many Bones' }))

    expect(wrapper.get('h2').text()).toBe('Too Many Bones')
    expect(pills(wrapper).map(pill => pill.text())).toEqual(['Last opened'])
  })

  it('shows the Game\'s initial on a coin that assistive tech skips', async () => {
    const wrapper = await mountHeroCard(gameWith({ name: 'cascadia' }))

    expect(coin(wrapper).text()).toBe('C')
    expect(coin(wrapper).attributes('aria-hidden')).toBe('true')
  })

  it('is drawn in the Game\'s tile colour', async () => {
    expect(bannerColor(await mountHeroCard(gameWith({ id: 1 })))).toBe('var(--color-tile-blue)')
    expect(bannerColor(await mountHeroCard(gameWith({ id: 4 })))).toBe('var(--color-tile-orange)')
  })

  it('leaves out the Game\'s Tags and Difficulty', async () => {
    const wrapper = await mountHeroCard(gameWith({
      difficulty: 2.4,
      tags: [
        { id: 1, name: 'Campaign' },
      ],
    }))

    expect(wrapper.text()).not.toContain('Campaign')
    expect(wrapper.text()).not.toContain('2.4')
  })

  it('opens the Game\'s page when the Game has no Condensed rules', async () => {
    const wrapper = await mountHeroCard(gameWith({ id: 7 }))

    await button(wrapper, 'Open game').trigger('click')

    expect(await currentPath(wrapper)).toBe('/games/7')
    await goBack(wrapper)
    expect(await currentPath(wrapper)).toBe('/')
  })

  describe('with Condensed rules', () => {
    it('opens them, with the Game\'s page on the way back', async () => {
      const wrapper = await mountHeroCard(gameWithCondensedRules({ id: 7 }))

      await button(wrapper, 'Open rules').trigger('click')

      expect(await currentPath(wrapper)).toBe('/games/7/condensed-rules')
      await goBack(wrapper)
      expect(await currentPath(wrapper)).toBe('/games/7')
      await goBack(wrapper)
      expect(await currentPath(wrapper)).toBe('/')
    })

    it('puts the Game\'s page in between only once when clicked twice', async () => {
      const wrapper = await mountHeroCard(gameWithCondensedRules({ id: 7 }))

      void button(wrapper, 'Open rules').trigger('click')
      await button(wrapper, 'Open rules').trigger('click')

      expect(await currentPath(wrapper)).toBe('/games/7/condensed-rules')
      await goBack(wrapper)
      await goBack(wrapper)
      expect(await currentPath(wrapper)).toBe('/')
    })

    it('leaves a click that opens a new tab to the browser', async () => {
      const wrapper = await mountHeroCard(gameWithCondensedRules({ id: 7 }))
      const link = button(wrapper, 'Open rules')
      expect(link.attributes('href')).toBe('/games/7/condensed-rules')

      await link.trigger('click', { ctrlKey: true })

      expect(await currentPath(wrapper)).toBe('/')
    })
  })
})

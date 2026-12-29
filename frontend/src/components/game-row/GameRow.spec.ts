import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import GameRow from './GameRow.vue'

describe('game row', () => {
  it('shows the Game\'s name beside a tile holding its first letter, capitalised', () => {
    const game = {
      id: 1,
      name: 'cascadia',
      minPlayers: null,
      maxPlayers: null,
      difficulty: null,
      tags: [],
      expansions: [],
      sections: [],
      houseRules: [],
    }
    const wrapper = mount(GameRow, {
      props: { game },
    })

    expect(wrapper.find('[data-testid="game-name"]').text()).toBe('cascadia')
    expect(wrapper.find('[data-testid="game-tile"]').text()).toBe('C')
  })

  it('colours the tile from the palette', () => {
    const game = {
      id: 1,
      name: 'Cascadia',
      minPlayers: null,
      maxPlayers: null,
      difficulty: null,
      tags: [],
      expansions: [],
      sections: [],
      houseRules: [],
    }
    const wrapper = mount(GameRow, {
      props: { game },
    })

    expect(wrapper.find('[data-testid="game-tile"]').classes().some(cls => cls.startsWith('bg-tile-'))).toBe(true)
  })
})

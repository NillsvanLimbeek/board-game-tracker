import { describe, expect, it } from 'vitest'
import { gamesNamed } from '@/lib/test-utils/mount-dashboard'
import { EXPANSION_NAMES, GAMES_WITH_EXPANSIONS, matchedExpansionParts, matchedParts, namesFound, SEARCH_NAMES, viaExpansionShown } from '@/lib/test-utils/search-games'
import { searchGames } from './search'

describe('searching Games', () => {
  it('finds a Game by part of its name, ignoring case', () => {
    expect(namesFound(SEARCH_NAMES, 'ISLAND')).toEqual(['Spirit Island'])
    expect(namesFound(SEARCH_NAMES, 'mars')).toEqual(['Terraforming Mars'])
  })

  it('ignores accents, in the name and in the text', () => {
    expect(namesFound(SEARCH_NAMES, 'orleans')).toEqual(['Orléans'])
    expect(namesFound(SEARCH_NAMES, 'cascádia')).toEqual(['Cascadia'])
  })

  it('tolerates small typos', () => {
    expect(namesFound(SEARCH_NAMES, 'wignspan')).toEqual(['Wingspan'])
  })

  it('leaves out names that only look a little alike', () => {
    expect(namesFound(SEARCH_NAMES, 'chess')).toEqual([])
  })

  it('matches words in any order', () => {
    expect(namesFound(SEARCH_NAMES, 'bones many')).toEqual(['Too Many Bones'])
  })

  it('needs every word to match', () => {
    expect(namesFound(SEARCH_NAMES, 'the crew')).toEqual(['The Crew'])
  })

  it('puts names that start with the text first, ignoring case and accents', () => {
    expect(namesFound(SEARCH_NAMES, 'sp')).toEqual(['Spirit Island', 'Wingspan'])
    expect(namesFound(['Theorem', 'Éorzea'], 'eor')).toEqual(['Éorzea', 'Theorem'])
    expect(namesFound(['Kosmos', 'Smørrebrød'], 'smo')).toEqual(['Smørrebrød', 'Kosmos'])
    expect(namesFound(['Dilodz', 'Łódź Rising'], 'lodz')).toEqual(['Łódź Rising', 'Dilodz'])
  })

  it('ignores spaces around the text and extra ones between words', () => {
    expect(namesFound(SEARCH_NAMES, '  sp ')).toEqual(['Spirit Island', 'Wingspan'])
    expect(namesFound(['New Sp', 'Sp New Horizons'], 'sp  new')).toEqual(['Sp New Horizons', 'New Sp'])
  })

  it('lists every Game alphabetically without a text', () => {
    expect(namesFound(['Wingspan', 'cascadia', 'Brass'], ' ')).toEqual(['Brass', 'cascadia', 'Wingspan'])
  })

  it('tells which parts of the name match', () => {
    const games = gamesNamed('Too Many Bones', 'Orléans')

    expect(matchedParts(searchGames(games, 'bones many'))).toEqual([
      ['Many', 'Bones'],
    ])
    expect(matchedParts(searchGames(games, 'orleans'))).toEqual([
      ['Orléans'],
    ])
    expect(matchedParts(searchGames(games, ''))).toEqual([
      [],
      [],
    ])
  })
})

describe('searching Expansions', () => {
  it('finds a Game through an Expansion, and names it', () => {
    expect(searchGames(GAMES_WITH_EXPANSIONS, 'jagged', EXPANSION_NAMES)).toEqual([
      {
        game: expect.objectContaining({ name: 'Spirit Island' }),
        nameMatches: [],
        viaExpansion: {
          name: 'Jagged Earth',
          matches: [
            [0, 5],
          ],
        },
      },
    ])
  })

  it.each([
    {
      expansions: ['Feather & Flame', 'Jagged Earth'],
      text: 'jagged earth',
      shown: 'Jagged Earth',
    },
    {
      expansions: ['The Clockwork Expansion', 'The Riverfolk Expansion'],
      text: 'the riverfolk expansion',
      shown: 'The Riverfolk Expansion',
    },
    {
      expansions: ['European Expansion', 'Oceania Expansion'],
      text: 'oceania expansion',
      shown: 'Oceania Expansion',
    },
    {
      expansions: ['Prelude', 'Prelude 2'],
      text: 'prelude 2',
      shown: 'Prelude 2',
    },
  ])('names "$shown" for "$text"', ({ expansions, text, shown }) => {
    expect(viaExpansionShown(expansions, text)).toBe(shown)
  })

  it('names the Expansion that matches every word, with the parts of that one that match', () => {
    expect(searchGames(GAMES_WITH_EXPANSIONS, 'deluxe pearlbrook', EXPANSION_NAMES)[0]?.viaExpansion).toEqual({
      name: 'Pearlbrook Deluxe',
      matches: [
        [0, 9],
        [11, 16],
      ],
    })
  })

  it('names an exact name first when several Expansions match every word, ignoring case and accents', () => {
    expect(viaExpansionShown(['Big Prélude', 'Prélude'], 'PRELUDE')).toBe('Prélude')
  })

  it('names the alphabetically first when several Expansions match every word and none is exact', () => {
    expect(viaExpansionShown(['Prelude 2', 'Big Prelude'], 'prelude')).toBe('Big Prelude')
  })

  it('names an Expansion with the words as typed before one that only looks like them', () => {
    expect(viaExpansionShown(['Feather & Flame', 'Jagged Earth'], 'earth')).toBe('Jagged Earth')
  })

  it('names the matching Expansion with its words in any order and small typos', () => {
    expect(viaExpansionShown(['Feather & Flame', 'Jagged Earth'], 'earth jaged')).toBe('Jagged Earth')
    expect(viaExpansionShown(['The Clockwork Expansion', 'The Riverfolk Expansion'], 'expansion rivrefolk')).toBe('The Riverfolk Expansion')
  })

  it('names the Expansion that matches the most words when none matches them all', () => {
    expect(viaExpansionShown(['Branch & Claw', 'Jagged Earth'], 'jagged earth claw')).toBe('Jagged Earth')
  })

  it('tells which parts of the shown Expansion match', () => {
    expect(matchedExpansionParts(['Feather & Flame', 'Jagged Earth'], 'earth jagged')).toEqual(['Jagged', 'Earth'])
    expect(matchedExpansionParts(['Prelude', 'Prelude 2'], 'prelude 2')).toEqual(['Prelude', '2'])
  })

  it('does not name an Expansion when the Game\'s own name matches', () => {
    const [result] = searchGames(GAMES_WITH_EXPANSIONS, 'island', EXPANSION_NAMES)

    expect(result?.game.name).toBe('Spirit Island')
    expect(result?.viaExpansion).toBeUndefined()
  })
})

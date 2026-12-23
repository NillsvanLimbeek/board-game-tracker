import type { GameSearchResult } from '@/lib/types/search'
import { searchGames } from '@/lib/utils/search'
import { gamesNamed } from './mount-dashboard'

/** Names to search in: some share letters, some words, and one has an accent. */
export const SEARCH_NAMES = [
  'Wingspan',
  'Spirit Island',
  'Too Many Bones',
  'Orléans',
  'Cascadia',
  'Ark Nova',
  'Terraforming Mars',
  'The Crew',
  'The Mind',
]

/** Games to search along with {@link EXPANSION_NAMES}. */
export const GAMES_WITH_EXPANSIONS = gamesNamed('Spirit Island', 'Everdell')

/** The Expansions of {@link GAMES_WITH_EXPANSIONS} by Game id, not in alphabetical order. */
export const EXPANSION_NAMES = new Map([
  [
    1,
    ['Jagged Earth', 'Branch & Claw', 'Island Extras'],
  ],
  [
    2,
    ['Pearlbrook Deluxe', 'Newleaf', 'pearlbrook'],
  ],
])

/** The names of the Games found for `text` in a Library of `names`, in order. */
export function namesFound(names: string[], text: string): string[] {
  return searchGames(gamesNamed(...names), text).map(({ game }) => game.name)
}

/** The parts of each found Game's name that are highlighted. */
export function matchedParts(results: GameSearchResult[]): string[][] {
  return results.map(({ game, nameMatches }) =>
    nameMatches.map(([start, end]) => game.name.slice(start, end + 1)))
}

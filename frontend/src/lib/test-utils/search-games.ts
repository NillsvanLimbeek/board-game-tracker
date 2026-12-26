import type { GameSearchResult } from '@/lib/types/search'
import { searchGames } from '@/lib/utils/search'
import { gamesNamed } from './mount-dashboard'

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

export const GAMES_WITH_EXPANSIONS = gamesNamed('Spirit Island', 'Everdell')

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

export function namesFound(names: string[], text: string): string[] {
  return searchGames(gamesNamed(...names), text).map(({ game }) => game.name)
}

export function matchedParts(results: GameSearchResult[]): string[][] {
  return results.map(({ game, nameMatches }) =>
    nameMatches.map(([start, end]) => game.name.slice(start, end + 1)))
}

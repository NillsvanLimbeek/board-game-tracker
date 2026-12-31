import type { ExpansionMatch, GameSearchResult } from '@/lib/types/search'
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

function searchViaExpansion(expansions: string[], text: string): ExpansionMatch | undefined {
  const [result] = searchGames(gamesNamed('Zoo Vadis'), text, new Map([
    [1, expansions],
  ]))
  return result?.viaExpansion
}

export function viaExpansionShown(expansions: string[], text: string): string | undefined {
  return searchViaExpansion(expansions, text)?.name
}

export function matchedExpansionParts(expansions: string[], text: string): string[] | undefined {
  const via = searchViaExpansion(expansions, text)
  return via?.matches.map(([start, end]) => via.name.slice(start, end + 1))
}

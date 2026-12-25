import type { Game } from 'contracts'
import type { GameSearchResult, TextPart, TextRange } from '@/lib/types/search'
import Fuse from 'fuse.js'
import { GAME_SEARCH_OPTIONS, PLAIN_LETTERS } from '@/lib/constants/search'
import { compareByName } from '@/lib/utils/names'

/** `text` without accents and in lowercase, so names compare as they do in Fuse, which doesn't export its own. */
function fold(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[łđøħŧıß]/g, letter => PLAIN_LETTERS[letter] ?? letter)
}

/**
 * The Games matching `text`, best match first, or all of them alphabetically without a text.
 * Also searches the names of each Game's Expansions, given by Game id.
 */
export function searchGames(
  games: Game[],
  text: string,
  expansionNames: ReadonlyMap<number, string[]> = new Map(),
): GameSearchResult[] {
  const query = text.trim().replace(/\s+/g, ' ')
  if (query === '')
    return games.slice().sort(compareByName).map(game => ({ game, nameMatches: [] }))

  const fuse = new Fuse(games, {
    ...GAME_SEARCH_OPTIONS,
    keys: [
      'name',
      {
        name: 'expansions',
        getFn: ({ id }) => expansionNames.get(id) ?? [],
      },
    ],
  })

  const results = fuse.search(query).map(({ item: game, matches = [] }): GameSearchResult => {
    const nameMatch = matches.find(({ key }) => key === 'name')
    if (nameMatch)
      return { game, nameMatches: nameMatch.indices }

    const [viaExpansion] = matches
      .map(({ value = '', indices }) => ({ name: value, matches: indices }))
      .sort(compareByName)
    return { game, nameMatches: [], viaExpansion }
  })

  // Fuse ranks "Wingspan" above "Spirit Island" for "sp".
  const startsWithQuery = ({ game }: GameSearchResult): boolean => fold(game.name).startsWith(fold(query))
  return [
    ...results.filter(startsWithQuery),
    ...results.filter(result => !startsWithQuery(result)),
  ]
}

/** Cuts `text` into the parts inside `ranges`, which are in order, and those around them. */
export function splitByRanges(text: string, ranges: readonly TextRange[]): TextPart[] {
  const parts: TextPart[] = []
  let position = 0
  for (const [start, end] of ranges) {
    parts.push(
      {
        text: text.slice(position, start),
        matched: false,
      },
      {
        text: text.slice(start, end + 1),
        matched: true,
      },
    )
    position = end + 1
  }
  parts.push({
    text: text.slice(position),
    matched: false,
  })
  return parts.filter(part => part.text !== '')
}

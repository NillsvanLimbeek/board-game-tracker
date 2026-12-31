import type { Game } from 'contracts'
import type { ExpansionMatch, GameSearchResult, TextPart, TextRange } from '@/lib/types/search'
import Fuse from 'fuse.js'
import { GAME_SEARCH_OPTIONS, PLAIN_LETTERS } from '@/lib/constants/search'
import { compareByName } from '@/lib/utils/names'

/** Compares names as Fuse does, which doesn't export its own. */
function fold(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[łđøħŧıß]/g, letter => PLAIN_LETTERS[letter] ?? letter)
}

function countMatchedWords(name: string, words: string[], threshold: number): number {
  const fuse = new Fuse([name], { ...GAME_SEARCH_OPTIONS, threshold })
  return words.filter(word => fuse.search(word).length > 0).length
}

// Fuse adds up the words matched by all of a Game's Expansions, without telling which one matched which.
function closestExpansion(matches: ExpansionMatch[], query: string): ExpansionMatch | undefined {
  const words = query.split(' ')
  const [closest] = matches
    .map(match => ({
      match,
      isExactName: fold(match.name) === fold(query),
      matchedWordCount: countMatchedWords(match.name, words, GAME_SEARCH_OPTIONS.threshold),
      exactWordCount: countMatchedWords(match.name, words, 0),
    }))
    .sort((a, b) =>
      b.matchedWordCount - a.matchedWordCount
      || Number(b.isExactName) - Number(a.isExactName)
      || b.exactWordCount - a.exactWordCount
      || compareByName(a.match, b.match))
  return closest?.match
}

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

    const expansionMatches = matches.map(({ value = '', indices }) => ({ name: value, matches: indices }))
    return {
      game,
      nameMatches: [],
      viaExpansion: closestExpansion(expansionMatches, query),
    }
  })

  // Fuse ranks "Wingspan" above "Spirit Island" for "sp".
  const startsWithQuery = ({ game }: GameSearchResult): boolean => fold(game.name).startsWith(fold(query))
  return [
    ...results.filter(startsWithQuery),
    ...results.filter(result => !startsWithQuery(result)),
  ]
}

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

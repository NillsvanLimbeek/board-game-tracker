import type { Game } from 'contracts'

export type TextRange = readonly [firstIndex: number, lastIndex: number]

export interface ExpansionMatch {
  name: string
  matches: readonly TextRange[]
}

export interface GameSearchResult {
  game: Game
  nameMatches: readonly TextRange[]
  viaExpansion?: ExpansionMatch
}

export interface TextPart {
  text: string
  matched: boolean
}

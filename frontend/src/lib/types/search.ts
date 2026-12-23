import type { Game } from 'contracts'

export type TextRange = readonly [firstIndex: number, lastIndex: number]

export interface GameSearchResult {
  game: Game
  nameMatches: readonly TextRange[]
  viaExpansion?: string
}

export interface TextPart {
  text: string
  matched: boolean
}

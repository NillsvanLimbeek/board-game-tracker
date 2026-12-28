import type { Expansion, Game, Section } from 'contracts'

export function expansionOf(game: Game, { expansionId }: Pick<Section, 'expansionId'>): Expansion | undefined {
  return game.expansions.find(({ id }) => id === expansionId)
}

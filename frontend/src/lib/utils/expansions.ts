import type { Expansion, Game, Section } from 'contracts'

export function expansionOf(game: Game, { expansionId }: Pick<Section, 'expansionId'>): Expansion | undefined {
  return game.expansions.find(({ id }) => id === expansionId)
}

export function sectionsOfExpansion(game: Game, expansionId: number): Section[] {
  return game.sections.filter(section => section.expansionId === expansionId)
}

export function ruleCountLabel(count: number): string {
  if (count === 0)
    return 'No rules yet'
  if (count === 1)
    return '+1 rule'

  return `+${count} rules`
}

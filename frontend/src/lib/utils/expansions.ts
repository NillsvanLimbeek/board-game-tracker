import type { Expansion, Game, HouseRule, Section } from 'contracts'

export function expansionOf({ expansions }: Pick<Game, 'expansions'>, tagged: Pick<Section, 'expansionId'> | undefined): Expansion | undefined {
  return expansions.find(({ id }) => id === tagged?.expansionId)
}

export function sectionsOfExpansion(game: Game, expansionId: number): Section[] {
  return game.sections.filter(section => section.expansionId === expansionId)
}

export function houseRulesOfExpansion(game: Game, expansionId: number): HouseRule[] {
  return game.houseRules.filter(houseRule => houseRule.expansionId === expansionId)
}

export function offExpansions(game: Pick<Game, 'expansions'>, tagged: Pick<Section, 'expansionId'>[]): Expansion[] {
  const expansions = tagged
    .map(item => expansionOf(game, item))
    .filter(expansion => expansion !== undefined)
    .filter(({ active }) => !active)
  return [
    ...new Set(expansions),
  ]
}

export function expansionsOffLabel(expansions: Expansion[]): string {
  const names = expansions.map(({ name }) => name).join(' and ')
  if (expansions.length === 1)
    return `${names} is off`

  return `${names} are off`
}

export function expansionContentsLabel(count: number): string {
  if (count === 0)
    return 'No rules yet'
  if (count === 1)
    return '+1 rule'

  return `+${count} rules`
}

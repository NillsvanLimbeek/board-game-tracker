import type { Game } from 'contracts'
import { countLabel } from './counts'
import { houseRulesOfExpansion, sectionsOfExpansion } from './expansions'
import { sectionCount } from './sections'

export function deleteExpansionWarning(game: Game, expansionId: number): string | undefined {
  const sentences = [
    deletedAlongLabel(game, expansionId),
    stayingHouseRulesLabel(game, expansionId),
  ].filter(sentence => sentence !== undefined)
  if (sentences.length === 0)
    return undefined

  return sentences.join(' ')
}

function deletedAlongLabel(game: Game, expansionId: number): string | undefined {
  const sections = sectionsOfExpansion(game, expansionId)
  const houseRules = houseRulesOfExpansion(game, expansionId)
  const counts: string[] = []
  if (sections.length > 0)
    counts.push(sectionCount(sections))
  if (houseRules.length > 0)
    counts.push(countLabel(houseRules.length, 'house rule'))
  if (counts.length === 0)
    return undefined

  return `Its ${counts.join(' and ')} will be deleted too.`
}

function stayingHouseRulesLabel(game: Game, expansionId: number): string | undefined {
  const sectionIds = sectionsOfExpansion(game, expansionId).map(({ id }) => id)
  const count = game.houseRules.filter(houseRule =>
    houseRule.expansionId !== expansionId
    && houseRule.sectionId !== null
    && sectionIds.includes(houseRule.sectionId)).length
  if (count === 0)
    return undefined

  let noun = 'house rule'
  if (houseRulesOfExpansion(game, expansionId).length > 0)
    noun = 'other house rule'
  if (count === 1)
    return `1 ${noun} in its sections stays, for the whole game.`

  return `${countLabel(count, noun)} in its sections stay, for the whole game.`
}

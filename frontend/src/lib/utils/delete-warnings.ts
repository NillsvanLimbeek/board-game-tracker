import type { Game } from 'contracts'
import { countLabel } from './counts'
import { houseRulesOfExpansion, sectionsOfExpansion } from './expansions'
import { houseRulesOfSection } from './house-rules'
import { sectionCountLabel } from './sections'

export function deleteSectionWarning(game: Game, sectionId: number): string | undefined {
  const count = houseRulesOfSection(game, sectionId).length
  if (count === 0)
    return undefined

  return movingHouseRulesLabel(count, `Its ${countLabel(count, 'house rule')}`)
}

export function deleteExpansionWarning(game: Game, expansionId: number): string | undefined {
  const sentences = [
    deletedAlongLabel(game, expansionId),
    otherHouseRulesLabel(game, expansionId),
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
    counts.push(sectionCountLabel(sections))
  if (houseRules.length > 0)
    counts.push(countLabel(houseRules.length, 'house rule'))
  if (counts.length === 0)
    return undefined

  return `Its ${counts.join(' and ')} will be deleted too.`
}

function otherHouseRulesLabel(game: Game, expansionId: number): string | undefined {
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

  return movingHouseRulesLabel(count, `${countLabel(count, noun)} in its sections`)
}

function movingHouseRulesLabel(count: number, subject: string): string {
  if (count === 1)
    return `${subject} isn't lost: it moves to the whole-game house rules at the top.`

  return `${subject} aren't lost: they move to the whole-game house rules at the top.`
}

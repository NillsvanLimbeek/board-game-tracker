import type { Expansion, Game, HouseRule } from 'contracts'
import type { HouseRuleGroup } from '@/lib/types/house-rules'
import { WHOLE_GAME_LABEL } from '@/lib/constants/house-rules'
import { countLabel } from './counts'
import { offExpansions } from './expansions'
import { visibleSections } from './sections'

export function houseRuleCount(game: Game): string {
  return countLabel(game.houseRules.length, 'rule')
}

export function expansionsHiding(game: Game, houseRule: Pick<HouseRule, 'sectionId' | 'expansionId'>): Expansion[] {
  const itsSection = game.sections.filter(({ id }) => id === houseRule.sectionId)
  return offExpansions(game, [houseRule, ...itsSection])
}

function applyingHouseRules(game: Game): HouseRule[] {
  const visibleIds = visibleSections(game).map(({ id }) => id)
  return game.houseRules.filter(({ active, sectionId }) => active && (sectionId === null || visibleIds.includes(sectionId)))
}

export function applyingLabel(game: Game): string {
  const count = applyingHouseRules(game).length
  if (count === 0)
    return 'None apply right now'
  if (count === 1)
    return '1 applies right now'

  return `${count} apply right now`
}

export function houseRuleGroups(game: Game): HouseRuleGroup[] {
  return [
    { id: null, heading: WHOLE_GAME_LABEL },
    ...game.sections,
  ]
    .map(({ id, heading }) => ({
      sectionId: id,
      heading,
      houseRules: game.houseRules.filter(({ sectionId }) => sectionId === id),
    }))
    .filter(({ houseRules }) => houseRules.length > 0)
}

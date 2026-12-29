import type { Game } from 'contracts'
import type { HouseRuleGroup } from '@/lib/types/house-rules'
import { WHOLE_GAME_LABEL } from '@/lib/constants/house-rules'
import { countLabel } from './counts'

export function houseRuleCount(game: Game): string {
  return countLabel(game.houseRules.length, 'rule')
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

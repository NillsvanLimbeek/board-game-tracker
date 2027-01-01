import type { Expansion, Game, HouseRule, Section } from 'contracts'
import type { HouseRuleGroup } from '@/lib/types/house-rules'
import { WHOLE_GAME_LABEL } from '@/lib/constants/house-rules'
import { countLabel } from './counts'
import { expansionOf, offExpansions } from './expansions'

export function houseRuleCountLabel(game: Game): string {
  return countLabel(game.houseRules.length, 'rule')
}

export function sectionOf({ sections }: Pick<Game, 'sections'>, houseRule: Pick<HouseRule, 'sectionId'> | undefined): Section | undefined {
  return sections.find(({ id }) => id === houseRule?.sectionId)
}

export function expansionsHiding(game: Game, houseRule: Pick<HouseRule, 'sectionId' | 'expansionId'>): Expansion[] {
  const itsSection = game.sections.filter(({ id }) => id === houseRule.sectionId)
  return offExpansions(game, [houseRule, ...itsSection])
}

export function expansionUnlessOfSection(game: Game, houseRule: HouseRule): Expansion | undefined {
  const expansion = expansionOf(game, houseRule)
  if (expansion?.id === sectionOf(game, houseRule)?.expansionId)
    return undefined

  return expansion
}

export function houseRulesOfSection({ houseRules }: Pick<Game, 'houseRules'>, sectionId: HouseRule['sectionId']): HouseRule[] {
  return houseRules.filter(houseRule => houseRule.sectionId === sectionId)
}

function applyingHouseRules(game: Game): HouseRule[] {
  return game.houseRules.filter(houseRule => houseRule.active && expansionsHiding(game, houseRule).length === 0)
}

export function applyingHouseRulesOfSection(game: Game, sectionId: HouseRule['sectionId']): HouseRule[] {
  return houseRulesOfSection({
    houseRules: applyingHouseRules(game),
  }, sectionId)
}

export function applyingHouseRuleCountLabel(game: Game): string | undefined {
  const count = applyingHouseRules(game).length
  if (count === 0)
    return undefined

  return countLabel(count, 'house rule')
}

export function applyingNowLabel(game: Game): string {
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
      houseRules: houseRulesOfSection(game, id),
    }))
    .filter(({ houseRules }) => houseRules.length > 0)
}

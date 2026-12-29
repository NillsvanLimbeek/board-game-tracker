import type { HouseRule, Section } from 'contracts'

export interface HouseRuleGroup {
  sectionId: Section['id'] | null
  heading: string
  houseRules: HouseRule[]
}

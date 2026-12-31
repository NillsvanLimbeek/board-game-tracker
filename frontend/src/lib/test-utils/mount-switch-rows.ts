import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import ExpansionRow from '@/components/expansion-row/ExpansionRow.vue'
import HouseRuleRow from '@/components/house-rule-row/HouseRuleRow.vue'
import { gameWith } from './games'
import { mountInApp } from './mount-in-app'

export const HOUSE_RULE_SWITCH_ERROR = 'Couldn\'t save the switch for a house rule. Try again.'

export function mountHouseRuleRows(texts: string[]): Promise<VueWrapper> {
  const houseRules = texts.map((text, index) => ({
    id: index + 1,
    text,
    sectionId: null,
    expansionId: null,
    active: true,
  }))
  const game = gameWith({ houseRules })
  return mountInApp(() => h('ul', houseRules.map(houseRule => h(HouseRuleRow, { houseRule, game }))))
}

export function mountExpansionRows(names: string[]): Promise<VueWrapper> {
  const expansions = names.map((name, index) => ({ id: index + 1, name, active: true }))
  const game = gameWith({ expansions })
  return mountInApp(() => h('ul', expansions.map(expansion => h(ExpansionRow, { expansion, game }))))
}

export function switches(wrapper: VueWrapper): DOMWrapper<Element>[] {
  return wrapper.findAll('[role="switch"]')
}

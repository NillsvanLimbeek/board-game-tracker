import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import type { ListGamesResponse } from 'contracts'
import { flushPromises } from '@vue/test-utils'

export function gamesTagged(tagNamesByGame: Record<string, string[]>): ListGamesResponse {
  const tagNames = [
    ...new Set(Object.values(tagNamesByGame).flat()),
  ]
  return Object.entries(tagNamesByGame).map(([name, tags], index) => ({
    id: index + 1,
    name,
    minPlayers: null,
    maxPlayers: null,
    difficulty: null,
    tags: tags.map(tag => ({ id: tagNames.indexOf(tag) + 1, name: tag })),
    expansions: [],
    sections: [],
    houseRules: [],
  }))
}

export const TAGGED_GAMES = gamesTagged({
  'Spirit Island': ['Solo', 'Co-op'],
  'Hanabi': ['Co-op'],
  'Cascadia': ['Solo', 'co-operative'],
  'Brass': [],
})

function chips(wrapper: VueWrapper): DOMWrapper<Element>[] {
  return wrapper.findAll('[role="group"][aria-label="Filter by Tag"] button')
}

function chipLabel(chip: DOMWrapper<Element>): string {
  return chip.text().replace(/\s+/g, ' ')
}

export function chipLabels(wrapper: VueWrapper): string[] {
  return chips(wrapper).map(chipLabel)
}

export function activeChips(wrapper: VueWrapper): string[] {
  return chips(wrapper)
    .filter(chip => chip.attributes('aria-pressed') === 'true')
    .map(chipLabel)
}

export async function tapChip(wrapper: VueWrapper, label: string): Promise<void> {
  const chip = chips(wrapper)[chipLabels(wrapper).indexOf(label)]
  if (!chip)
    throw new Error(`No chip reading ${label}`)
  await chip.trigger('click')
  await flushPromises()
}

export function hasChipPlaceholders(wrapper: VueWrapper): boolean {
  return wrapper.find('[data-testid="tag-chips-skeleton"]').exists()
}

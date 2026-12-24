import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import type { ListGamesResponse } from 'contracts'
import { flushPromises } from '@vue/test-utils'

/** Games in the shape `GET /api/games` returns, from the names of the Tags each one carries. */
export function gamesTagged(tagNamesByGame: Record<string, string[]>): ListGamesResponse {
  const tagNames = [
    ...new Set(Object.values(tagNamesByGame).flat()),
  ]
  return Object.entries(tagNamesByGame).map(([name, tags], index) => ({
    id: index + 1,
    name,
    difficulty: null,
    tags: tags.map(tag => ({ id: tagNames.indexOf(tag) + 1, name: tag })),
    expansions: [],
    sections: [],
  }))
}

/** A Library with Tags carried by one Game and by several, and a Game without any. */
export const TAGGED_GAMES = gamesTagged({
  'Spirit Island': ['Solo', 'Co-op'],
  'Hanabi': ['Co-op'],
  'Cascadia': ['Solo', 'co-operative'],
  'Brass': [],
})

function chips(wrapper: VueWrapper): DOMWrapper<Element>[] {
  return wrapper.findAll('[role="group"][aria-label="Filter by Tag"] button')
}

/** How a chip reads: "All", or a Tag's name and its count ("Solo 2"). */
function chipLabel(chip: DOMWrapper<Element>): string {
  return chip.text().replace(/\s+/g, ' ')
}

/** The chips above the list as they read, in order: a Tag's name, then its count ("Solo 2"). */
export function chipLabels(wrapper: VueWrapper): string[] {
  return chips(wrapper).map(chipLabel)
}

/** The chips that are active, as they read. */
export function activeChips(wrapper: VueWrapper): string[] {
  return chips(wrapper)
    .filter(chip => chip.attributes('aria-pressed') === 'true')
    .map(chipLabel)
}

/** Taps the chip that reads `label`. */
export async function tapChip(wrapper: VueWrapper, label: string): Promise<void> {
  const chip = chips(wrapper)[chipLabels(wrapper).indexOf(label)]
  if (!chip)
    throw new Error(`No chip reading ${label}`)
  await chip.trigger('click')
  await flushPromises()
}

/** Whether placeholders stand in for the chips. */
export function hasChipPlaceholders(wrapper: VueWrapper): boolean {
  return wrapper.find('[data-testid="tag-chips-skeleton"]').exists()
}

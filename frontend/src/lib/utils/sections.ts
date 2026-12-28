import type { Game, Section } from 'contracts'
import { expansionOf } from './expansions'

export function hasText(section: Section): boolean {
  return section.text.trim() !== ''
}

export function sectionCount(sections: Section[]): string {
  if (sections.length === 1)
    return '1 section'

  return `${sections.length} sections`
}

export function visibleSections(game: Game): Section[] {
  return game.sections.filter(section => expansionOf(game, section)?.active !== false)
}

export function visibleSectionsLabel(game: Game): string {
  const visible = visibleSections(game)
  if (visible.length === 0)
    return `${sectionCount(game.sections)} · all hidden`

  return sectionCount(visible)
}

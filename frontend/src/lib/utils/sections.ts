import type { Game, Section } from 'contracts'
import { countLabel } from './counts'
import { expansionOf } from './expansions'
import { renderMarkdown } from './markdown'

export function hasText(section: Section): boolean {
  return section.text.trim() !== ''
}

export function sectionCountLabel(sections: Section[]): string {
  return countLabel(sections.length, 'section')
}

export function sectionContentsLabel(section: Section): string {
  const { body } = new DOMParser().parseFromString(renderMarkdown(section.text), 'text/html')
  const counts = [
    { noun: 'paragraph', count: body.querySelectorAll(':scope > p').length },
    { noun: 'bullet', count: body.querySelectorAll('ul > li').length },
    { noun: 'step', count: body.querySelectorAll('ol > li').length },
  ].filter(({ count }) => count > 0)
  if (counts.length === 0)
    return 'No text yet'

  return counts.map(({ noun, count }) => countLabel(count, noun)).join(' · ')
}

export function visibleSections(game: Game): Section[] {
  return game.sections.filter(section => expansionOf(game, section)?.active !== false)
}

export function visibleSectionsLabel(game: Game): string {
  const visible = visibleSections(game)
  if (visible.length === 0)
    return `${sectionCountLabel(game.sections)} · all hidden`

  return sectionCountLabel(visible)
}

// Matches what deleting a Section does in the database (`onDelete` in backend/src/db/schema.ts).
export function withoutSections(game: Game, isRemoved: (section: Section) => boolean): Game {
  const removedIds = game.sections.filter(isRemoved).map(({ id }) => id)
  return {
    ...game,
    sections: game.sections.filter(({ id }) => !removedIds.includes(id)),
    houseRules: game.houseRules.map((houseRule) => {
      if (houseRule.sectionId !== null && removedIds.includes(houseRule.sectionId))
        return { ...houseRule, sectionId: null }

      return houseRule
    }),
  }
}

// Like `withoutSections`, matches the database.
export function withoutExpansion(game: Game, expansionId: number): Game {
  const { houseRules, ...rest } = withoutSections(game, section => section.expansionId === expansionId)
  return {
    ...rest,
    expansions: game.expansions.filter(({ id }) => id !== expansionId),
    houseRules: houseRules.filter(houseRule => houseRule.expansionId !== expansionId),
  }
}

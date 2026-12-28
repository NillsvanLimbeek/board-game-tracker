import type { Game, Section } from 'contracts'
import { expansionOf } from './expansions'
import { renderMarkdown } from './markdown'

export function hasText(section: Section): boolean {
  return section.text.trim() !== ''
}

export function sectionCount(sections: Section[]): string {
  return countLabel(sections.length, 'section')
}

function countLabel(count: number, noun: string): string {
  if (count === 1)
    return `1 ${noun}`

  return `${count} ${noun}s`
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
    return `${sectionCount(game.sections)} · all hidden`

  return sectionCount(visible)
}

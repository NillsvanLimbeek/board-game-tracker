import type { Section } from 'contracts'

export function hasText(section: Section): boolean {
  return section.text.trim() !== ''
}

export function sectionCount(sections: Section[]): string {
  if (sections.length === 1)
    return '1 section'

  return `${sections.length} sections`
}

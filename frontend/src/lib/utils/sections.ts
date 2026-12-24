import type { Section } from 'contracts'

export function hasText(section: Section): boolean {
  return section.text.trim() !== ''
}

/** How many Sections there are, as in "4 sections". */
export function sectionCount(sections: Section[]): string {
  return `${sections.length} ${sections.length === 1
    ? 'section'
    : 'sections'}`
}

import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import type { Mock } from 'vitest'
import type { LibraryGame } from './games-api'
import { waitForTitle } from './game-page'
import { stubGamesApi } from './games-api'
import { mountPages } from './mount-pages'

export async function openCondensedRules(fetchMock: Mock<typeof fetch>, textByHeading: Record<string, string>): Promise<VueWrapper> {
  return openCondensedRulesOf(fetchMock, {
    name: 'Wingspan',
    sections: Object.entries(textByHeading).map(([heading, text]) => ({ heading, text })),
  })
}

export async function openCondensedRulesOf(fetchMock: Mock<typeof fetch>, game: LibraryGame): Promise<VueWrapper> {
  stubGamesApi(fetchMock, [game])
  const wrapper = await mountPages('/games/1/condensed-rules')
  await waitForTitle(wrapper, game.name)
  return wrapper
}

export function sectionText(wrapper: VueWrapper, heading: string): Omit<DOMWrapper<Element>, 'exists'> {
  const section = wrapper.findAll('section').find(el => el.find('h2').text() === heading)
  if (!section)
    throw new Error(`No Section headed ${heading}`)
  return section.get('[data-testid="section-text"]')
}

export function expansionLabels(wrapper: VueWrapper): Record<string, string[]> {
  return Object.fromEntries(wrapper.findAll('section').map(section => [
    section.get('h2').text(),
    textsOf(section, '[data-testid="pill"]'),
  ]))
}

export function textsOf(wrapper: Pick<DOMWrapper<Element>, 'findAll'>, selector: string): string[] {
  return wrapper.findAll(selector).map(el => el.text())
}

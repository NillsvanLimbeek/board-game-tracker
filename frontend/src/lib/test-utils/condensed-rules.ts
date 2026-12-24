import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import type { Mock } from 'vitest'
import { waitForTitle } from './game-page'
import { stubGamesApi } from './games-api'
import { mountPages } from './mount-pages'

/** Opens the Condensed rules of a Game whose Sections have these texts, by heading. */
export async function openCondensedRules(fetchMock: Mock<typeof fetch>, textByHeading: Record<string, string>): Promise<VueWrapper> {
  stubGamesApi(fetchMock, [
    {
      name: 'Wingspan',
      sections: Object.entries(textByHeading).map(([heading, text]) => ({ heading, text })),
    },
  ])
  const wrapper = await mountPages('/games/1/condensed-rules')
  await waitForTitle(wrapper, 'Wingspan')
  return wrapper
}

/** The Section's text as shown below its heading. */
export function sectionText(wrapper: VueWrapper, heading: string): Omit<DOMWrapper<Element>, 'exists'> {
  const section = wrapper.findAll('section').find(el => el.find('h2').text() === heading)
  if (!section)
    throw new Error(`No Section headed ${heading}`)
  return section.get('[data-testid="section-text"]')
}

/** The texts of all elements matching `selector`, in order. */
export function textsOf(wrapper: Pick<DOMWrapper<Element>, 'findAll'>, selector: string): string[] {
  return wrapper.findAll(selector).map(el => el.text())
}

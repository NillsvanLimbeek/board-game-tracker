import type { APIRequestContext, Locator, Page } from '@playwright/test'
import type { ListGamesResponse, Section } from 'contracts'
import { expect } from '@playwright/test'

/** Gives the Game with this id Condensed rules through the API: a Section without text per heading. */
export async function startCondensedRules(request: APIRequestContext, gameId: number, headings: string[]): Promise<Section[]> {
  const response = await request.post(`/api/games/${gameId}/condensed-rules`, {
    data: { headings },
  })
  expect(response.status()).toBe(201)
  return response.json()
}

/** The Sections the API lists for the Game with this id. */
export async function sectionsOf(request: APIRequestContext, gameId: number): Promise<Section[] | undefined> {
  const games: ListGamesResponse = await (await request.get('/api/games')).json()
  return games.find(({ id }) => id === gameId)?.sections
}

/** The chips for jumping to a Section, in order. */
export function sectionChips(page: Page): Locator {
  return page.getByRole('navigation', { name: 'Sections' }).getByRole('button')
}

/** The chip of the Section you're in. */
export function currentChip(page: Page): Locator {
  return page.getByRole('navigation', { name: 'Sections' }).locator('[aria-current=true]')
}

// Mirrors py-6 on CondensedRulesSection.vue.
export const SECTION_PADDING = 24

/** How far the Section's heading is below the chips, in px. */
export async function distanceBelowChips(page: Page, heading: string): Promise<number> {
  const chips = (await page.getByRole('navigation', { name: 'Sections' }).boundingBox())!
  const box = (await page.getByRole('heading', { name: heading, level: 2, exact: true }).boundingBox())!
  return box.y - chips.y - chips.height
}

/** Scrolls the page until the Section starts right below the chips. */
export async function scrollToSection(page: Page, heading: string): Promise<void> {
  // The chips move along until they stick, so the first scroll can fall short.
  for (let scrolls = 0; scrolls < 2; scrolls++) {
    const distance = await distanceBelowChips(page, heading) - SECTION_PADDING
    await page.locator('[data-app-content]').evaluate((el, distance) => {
      el.scrollTop += distance
    }, distance)
  }
}

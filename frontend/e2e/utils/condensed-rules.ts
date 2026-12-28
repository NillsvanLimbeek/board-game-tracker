import type { APIRequestContext, APIResponse, Locator, Page } from '@playwright/test'
import type { ListGamesResponse, Section, SectionRequest } from 'contracts'
import { expect } from '@playwright/test'

export async function startCondensedRules(request: APIRequestContext, gameId: number, headings: string[]): Promise<Section[]> {
  const response = await request.post(`/api/games/${gameId}/condensed-rules`, {
    data: { headings },
  })
  expect(response.status()).toBe(201)
  return response.json()
}

export const INVALID_SECTIONS = [
  { text: 'Deal 5 cards.', expansionId: null },
  { heading: '  ', text: 'Deal 5 cards.', expansionId: null },
  { heading: 'Setup', expansionId: null },
  { heading: 'Setup', text: '' },
]

export async function createSection(request: APIRequestContext, gameId: number, section: Pick<SectionRequest, 'heading'> & Partial<SectionRequest>): Promise<Section> {
  const response = await request.post(`/api/games/${gameId}/sections`, {
    data: { text: '', expansionId: null, ...section },
  })
  expect(response.status()).toBe(201)
  return response.json()
}

export function orderSections(request: APIRequestContext, gameId: number, sectionIds: number[]): Promise<APIResponse> {
  return request.put(`/api/games/${gameId}/condensed-rules/order`, {
    data: { sectionIds },
  })
}

export async function sectionsOf(request: APIRequestContext, gameId: number): Promise<Section[] | undefined> {
  const games: ListGamesResponse = await (await request.get('/api/games')).json()
  return games.find(({ id }) => id === gameId)?.sections
}

export function expansionLabels(page: Page): Locator {
  return page.locator('section').getByTestId('pill')
}

export function sectionChips(page: Page): Locator {
  return page.getByRole('navigation', { name: 'Sections' }).getByRole('button')
}

export function currentChip(page: Page): Locator {
  return page.getByRole('navigation', { name: 'Sections' }).locator('[aria-current=true]')
}

// Mirrors py-6 on CondensedRulesSection.vue.
export const SECTION_PADDING = 24

export async function distanceBelowChips(page: Page, heading: string): Promise<number> {
  const chips = (await page.getByRole('navigation', { name: 'Sections' }).boundingBox())!
  const box = (await page.getByRole('heading', { name: heading, level: 2, exact: true }).boundingBox())!
  return box.y - chips.y - chips.height
}

export async function scrollToSection(page: Page, heading: string): Promise<void> {
  // The chips move along until they stick, so the first scroll can fall short.
  for (let scrolls = 0; scrolls < 2; scrolls++) {
    const distance = await distanceBelowChips(page, heading) - SECTION_PADDING
    await page.locator('[data-app-content]').evaluate((el, distance) => {
      el.scrollTop += distance
    }, distance)
  }
}

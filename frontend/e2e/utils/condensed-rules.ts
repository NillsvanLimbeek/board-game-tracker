import type { APIRequestContext, APIResponse, Locator, Page } from '@playwright/test'
import type { Section, SectionRequest } from 'contracts'
import { expect } from '@playwright/test'
import { columnBox } from './column'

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

export async function changeSection(request: APIRequestContext, gameId: number, { id, ...fields }: Section): Promise<void> {
  const response = await request.put(`/api/games/${gameId}/sections/${id}`, { data: fields })
  expect(response.status()).toBe(200)
}

export function orderSections(request: APIRequestContext, gameId: number, sectionIds: number[]): Promise<APIResponse> {
  return request.put(`/api/games/${gameId}/condensed-rules/order`, {
    data: { sectionIds },
  })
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

// Mirrors px-5 on the bar in BaseRulesHeader.vue.
const HEADER_MARGIN = 20

export async function expectHeaderButtonsInsideMargins(page: Page): Promise<void> {
  const column = await columnBox(page)
  const backBox = (await page.getByRole('button', { name: 'Back' }).boundingBox())!
  const addBox = (await page.getByRole('link', { name: 'Add section' }).boundingBox())!
  const arrangeBox = (await page.getByRole('link', { name: 'Arrange sections' }).boundingBox())!

  expect(backBox.x).toBeGreaterThanOrEqual(column.x + HEADER_MARGIN)
  expect(addBox.x).toBeGreaterThanOrEqual(backBox.x + backBox.width)
  expect(arrangeBox.x).toBeGreaterThanOrEqual(addBox.x + addBox.width)
  expect(arrangeBox.x + arrangeBox.width).toBeLessThanOrEqual(column.x + column.width - HEADER_MARGIN)
}

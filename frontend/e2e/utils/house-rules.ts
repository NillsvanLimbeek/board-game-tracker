import type { APIRequestContext, Locator, Page } from '@playwright/test'
import type { HouseRule, HouseRuleRequest } from 'contracts'
import { expect } from '@playwright/test'
import { failRequests } from './fail-requests'
import { waitForOpenSheet } from './quick-actions'

export const INVALID_HOUSE_RULES = [
  { sectionId: null, expansionId: null },
  { text: ' \n ', sectionId: null, expansionId: null },
  { text: 'Skip flavour text.', expansionId: null },
  { text: 'Skip flavour text.', sectionId: '1', expansionId: null },
  { text: 'Skip flavour text.', sectionId: null },
  { text: 'Skip flavour text.', sectionId: null, expansionId: '1' },
]

export async function createHouseRule(request: APIRequestContext, gameId: number, houseRule: Pick<HouseRuleRequest, 'text'> & Partial<HouseRuleRequest>): Promise<HouseRule> {
  const response = await request.post(`/api/games/${gameId}/house-rules`, {
    data: { sectionId: null, expansionId: null, ...houseRule },
  })
  expect(response.status()).toBe(201)
  return response.json()
}

export async function changeHouseRule(request: APIRequestContext, gameId: number, { id, text, sectionId, expansionId }: HouseRule): Promise<void> {
  const response = await request.put(`/api/games/${gameId}/house-rules/${id}`, {
    data: { text, sectionId, expansionId },
  })
  expect(response.status()).toBe(200)
}

export async function switchHouseRuleOff(request: APIRequestContext, gameId: number, id: number): Promise<void> {
  const response = await request.patch(`/api/games/${gameId}/house-rules/${id}`, {
    data: { active: false },
  })
  expect(response.status()).toBe(200)
}

export function houseRulesCard(page: Page): Locator {
  return page.getByRole('link', { name: /^House rules/ })
}

export async function listedHouseRules(page: Page): Promise<Record<string, string[]>> {
  const groups = await page.getByRole('main').getByRole('region').all()
  return Object.fromEntries(await Promise.all(groups.map(async group => [
    await group.getByRole('heading').textContent(),
    (await group.getByTestId('house-rule-text').allTextContents()).map(text => text.trim()),
  ])))
}

export function houseRuleTexts(page: Page): Locator {
  return page.getByTestId('house-rule-text')
}

export function wholeGameHouseRules(page: Page): Locator {
  return page.getByRole('note', { name: 'House rules · Whole game' }).getByTestId('house-rule-text')
}

export function houseRulesUnder(page: Page, heading: string): Locator {
  return page.locator('section')
    .filter({
      has: page.getByRole('heading', { name: heading, exact: true }),
    })
    .getByRole('note', { name: 'House rule', exact: true })
    .getByTestId('house-rule-text')
}

export function notedHouseRule(page: Page, text: string): Locator {
  return page.getByRole('note').getByTestId('house-rule').filter({ hasText: text })
}

export function houseRuleSwitch(page: Page, text: string): Locator {
  return page.getByRole('switch', { name: text, exact: true })
}

export function houseRuleSwitchThumb(page: Page, text: string): Locator {
  return houseRuleSwitch(page, text).locator('[data-slot="thumb"]')
}

export function houseRuleCard(page: Page, text: string): Locator {
  return page.getByRole('link', { name: text })
}

export function ruleField(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Rule' })
}

export function sectionChoice(page: Page): Locator {
  return page.getByRole('group', { name: 'Section' })
}

export function sectionChoiceChip(page: Page, name: string): Locator {
  return sectionChoice(page).getByRole('button', { name, exact: true })
}

export function sectionChoiceScroll(page: Page): Promise<{ left: number, end: number }> {
  return sectionChoiceChip(page, 'Whole game').evaluate((chip) => {
    const row = chip.parentElement!
    return { left: row.scrollLeft, end: row.scrollWidth - row.clientWidth }
  })
}

export function filledInLine(page: Page): Locator {
  return page.getByText('Filled in from the section. Tap to change.')
}

export function writingSummary(page: Page): Locator {
  return page.getByTestId('writing-summary')
}

export function deleteButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Delete house rule' })
}

export function deleteQuestion(page: Page): Locator {
  return page.getByRole('dialog', { name: 'Delete this house rule?' })
}

export async function askToDeleteHouseRule(page: Page): Promise<void> {
  await deleteButton(page).click()
  await waitForOpenSheet(page)
  await expect(deleteQuestion(page)).toBeVisible()
}

export async function confirmDeletingHouseRule(page: Page): Promise<void> {
  await deleteQuestion(page).getByRole('button', { name: 'Delete house rule' }).click()
}

export async function failHouseRuleRequests(page: Page): Promise<void> {
  await failRequests(page, '/api/games/*/house-rules{,/*}')
}

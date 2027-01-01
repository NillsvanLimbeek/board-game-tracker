import type { APIRequestContext, Locator, Page } from '@playwright/test'
import type { Expansion } from 'contracts'
import { expect } from '@playwright/test'
import { failRequests } from './fail-requests'

export async function createExpansion(request: APIRequestContext, gameId: number, name: string): Promise<Expansion> {
  const response = await request.post(`/api/games/${gameId}/expansions`, {
    data: { name },
  })
  expect(response.status()).toBe(201)
  return response.json()
}

async function switchExpansion(request: APIRequestContext, gameId: number, id: number, active: boolean): Promise<void> {
  const response = await request.patch(`/api/games/${gameId}/expansions/${id}`, {
    data: { active },
  })
  expect(response.status()).toBe(200)
}

export async function switchExpansionOff(request: APIRequestContext, gameId: number, id: number): Promise<void> {
  await switchExpansion(request, gameId, id, false)
}

export async function switchExpansionOn(request: APIRequestContext, gameId: number, id: number): Promise<void> {
  await switchExpansion(request, gameId, id, true)
}

export async function deleteExpansion(request: APIRequestContext, gameId: number, id: number): Promise<void> {
  const response = await request.delete(`/api/games/${gameId}/expansions/${id}`)
  expect(response.ok()).toBe(true)
}

export function rowNames(page: Page): Locator {
  return page.getByTestId('expansion-name')
}

export function expansionRow(page: Page, name: string): Locator {
  return page.getByRole('listitem').filter({
    has: expansionSwitch(page, name),
  })
}

export function expansionSwitch(page: Page, name: string): Locator {
  return page.getByRole('switch', { name, exact: true })
}

export function nameField(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Expansion name' })
}

export async function addExpansion(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name: 'Add expansion' }).click()
  await nameField(page).fill(name)
  await page.getByRole('button', { name: 'Add', exact: true }).click()
}

export async function failExpansionRequests(page: Page): Promise<void> {
  await failRequests(page, '/api/games/*/expansions{,/*}')
}

export function recordSavedStates(page: Page): boolean[] {
  const states: boolean[] = []
  page.on('response', async (response) => {
    if (response.request().method() === 'PATCH')
      states.push((await response.json() as Expansion).active)
  })
  return states
}

import type { APIRequestContext, Locator, Page } from '@playwright/test'
import type { Expansion, ListGamesResponse } from 'contracts'
import { expect } from '@playwright/test'

export async function createExpansion(request: APIRequestContext, gameId: number, name: string): Promise<Expansion> {
  const response = await request.post(`/api/games/${gameId}/expansions`, {
    data: { name },
  })
  expect(response.status()).toBe(201)
  return response.json()
}

export async function switchExpansionOff(request: APIRequestContext, gameId: number, id: number): Promise<void> {
  const response = await request.patch(`/api/games/${gameId}/expansions/${id}`, {
    data: { active: false },
  })
  expect(response.status()).toBe(200)
}

export async function expansionsOf(request: APIRequestContext, gameId: number): Promise<Expansion[] | undefined> {
  const games: ListGamesResponse = await (await request.get('/api/games')).json()
  return games.find(({ id }) => id === gameId)?.expansions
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
  await page.route('/api/games/*/expansions{,/*}', route => route.fulfill({
    status: 500,
    json: { error: 'Nope' },
  }))
}

export function recordSavedStates(page: Page): boolean[] {
  const states: boolean[] = []
  page.on('response', async (response) => {
    if (response.request().method() === 'PATCH')
      states.push((await response.json() as Expansion).active)
  })
  return states
}

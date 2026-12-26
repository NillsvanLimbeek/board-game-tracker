import type { APIRequestContext, Locator, Page } from '@playwright/test'
import type { CreateGameRequest, ListGamesResponse } from 'contracts'
import { expect } from '@playwright/test'

export async function createGame(request: APIRequestContext, game: CreateGameRequest): Promise<void> {
  const response = await request.post('/api/games', { data: game })
  expect(response.status()).toBe(201)
}

export async function tagNamesByGame(request: APIRequestContext): Promise<Record<string, string[]>> {
  const games: ListGamesResponse = await (await request.get('/api/games')).json()
  return Object.fromEntries(games.map(game => [
    game.name,
    game.tags.map(tag => tag.name),
  ]))
}

export function chips(page: Page): Locator {
  return page.getByRole('group', { name: 'Filter by Tag' }).getByRole('button')
}

export function pickedTags(page: Page): Locator {
  return page.getByTestId('picked-tag')
}

export async function enterTag(page: Page, name: string): Promise<void> {
  const field = page.getByRole('combobox', { name: 'Tags' })
  await field.pressSequentially(name)
  await field.press('Enter')
  await expect(field).toHaveValue('')
}

import type { APIRequestContext, Locator, Page } from '@playwright/test'
import type { CreateGameRequest, ListGamesResponse } from 'contracts'
import { expect } from '@playwright/test'

/** Adds a Game through the API, for tests that need Games carrying Tags. */
export async function createGame(request: APIRequestContext, game: CreateGameRequest): Promise<void> {
  const response = await request.post('/api/games', { data: game })
  expect(response.status()).toBe(201)
}

/** The names of every Game's Tags as the API lists them, by Game name. */
export async function tagNamesByGame(request: APIRequestContext): Promise<Record<string, string[]>> {
  const games: ListGamesResponse = await (await request.get('/api/games')).json()
  return Object.fromEntries(games.map(game => [
    game.name,
    game.tags.map(tag => tag.name),
  ]))
}

/** The dashboard's chips for filtering by Tag, "All" first. */
export function chips(page: Page): Locator {
  return page.getByRole('group', { name: 'Filter by Tag' }).getByRole('button')
}

/** The Tags picked in the form, as they read. */
export function pickedTags(page: Page): Locator {
  return page.getByTestId('picked-tag')
}

/** Types a Tag's name into the form's Tags field and presses enter. */
export async function enterTag(page: Page, name: string): Promise<void> {
  const field = page.getByRole('combobox', { name: 'Tags' })
  await field.pressSequentially(name)
  await field.press('Enter')
  await expect(field).toHaveValue('')
}

import type { APIRequestContext } from '@playwright/test'
import type { Game, ListGamesResponse } from 'contracts'

export async function readGame(request: APIRequestContext, gameId: number): Promise<Game | undefined> {
  const games: ListGamesResponse = await (await request.get('/api/games')).json()
  return games.find(({ id }) => id === gameId)
}

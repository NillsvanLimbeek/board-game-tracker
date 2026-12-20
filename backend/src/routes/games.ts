import type { Game, ListGamesResponse } from 'shared'
import { createApp } from '../app'
import { createDb } from '../db'
import { games } from '../db/schema'

export const gamesRoute = createApp()
  .get('/', async (c) => {
    const db = createDb(c.env.DB)
    // `satisfies` on the literal also rejects columns the contract doesn't have.
    const columns = {
      id: games.id,
      name: games.name,
      difficulty: games.difficulty,
    } satisfies Record<keyof Game, unknown>
    const body: ListGamesResponse = await db.select(columns).from(games)
    return c.json(body)
  })

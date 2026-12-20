import type { ListGamesResponse } from 'shared'
import { createApp } from '../app'
import { createDb } from '../db'
import { games } from '../db/schema'

export const gamesRoute = createApp()
  .get('/', async (c) => {
    const db = createDb(c.env.DB)
    const body: ListGamesResponse = await db
      .select({ id: games.id, name: games.name, difficulty: games.difficulty })
      .from(games)
    return c.json(body)
  })

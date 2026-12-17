import { createApp } from '../app'
import { createDb } from '../db'
import { games } from '../db/schema'

export const gamesRoute = createApp()
  .get('/', async (c) => {
    const db = createDb(c.env.DB)
    const rows = await db.select().from(games)
    return c.json(rows)
  })

import type { ApiErrorResponse, CreateGameResponse, Game, ListGamesResponse } from 'shared'
import { vValidator } from '@hono/valibot-validator'
import { eq } from 'drizzle-orm'
import { CreateGameRequestSchema } from 'shared'
import { createApp } from '../app'
import { createDb } from '../db'
import { games } from '../db/schema'

// `satisfies` on the literal also rejects columns the contract doesn't have.
const GAME_COLUMNS = {
  id: games.id,
  name: games.name,
  difficulty: games.difficulty,
} satisfies Record<keyof Game, unknown>

export const gamesRoute = createApp()
  .get('/', async (c) => {
    const db = createDb(c.env.DB)
    const body: ListGamesResponse = await db.select(GAME_COLUMNS).from(games)
    return c.json(body)
  })
  .post(
    '/',
    vValidator('json', CreateGameRequestSchema, (result, c) => {
      if (!result.success)
        return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
    }),
    async (c) => {
      const { name, difficulty } = c.req.valid('json')
      const db = createDb(c.env.DB)
      // The unique index on lower(name) turns a duplicate into no row, in one statement.
      const [created]: CreateGameResponse[] = await db.insert(games)
        .values({ name, difficulty: difficulty ?? null })
        .onConflictDoNothing()
        .returning(GAME_COLUMNS)
      if (!created)
        return c.json<ApiErrorResponse>({ error: `${name} is already in your library` }, 409)
      return c.json(created, 201)
    },
  )
  // Any other id can't exist, so it falls through to the app's 404.
  .delete('/:id{[0-9]+}', async (c) => {
    const db = createDb(c.env.DB)
    const [deleted] = await db.delete(games)
      .where(eq(games.id, Number(c.req.param('id'))))
      .returning({ id: games.id })
    if (!deleted)
      return c.json<ApiErrorResponse>({ error: 'This Game does not exist' }, 404)
    return c.body(null, 204)
  })

import type { ApiErrorResponse, CreateExpansionResponse, UpdateExpansionResponse } from 'contracts'
import { vValidator } from '@hono/valibot-validator'
import { CreateExpansionRequestSchema, UpdateExpansionRequestSchema } from 'contracts'
import { createApp } from '../app'
import { createDb } from '../db'
import { isReferenceMissing } from '../db/errors'
import { EXPANSION_COLUMNS, isExpansionOfGame } from '../db/expansions'
import { isExpansionNameTaken } from '../db/names'
import { expansions } from '../db/schema'

export const expansionsRoute = createApp()

// Any other id can't exist, so it falls through to the app's 404.
expansionsRoute.post(
  '/:gameId{[0-9]+}/expansions',
  vValidator('json', CreateExpansionRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const { name } = c.req.valid('json')

    try {
      const [created] = await createDb(c.env.DB)
        .insert(expansions)
        .values({
          gameId: Number(c.req.param('gameId')),
          name,
        })
        .returning(EXPANSION_COLUMNS)
      const body: CreateExpansionResponse = created!
      return c.json(body, 201)
    }
    catch (error) {
      if (isExpansionNameTaken(error))
        return c.json<ApiErrorResponse>({ error: `This Game already has the Expansion ${name}` }, 409)
      if (isReferenceMissing(error))
        return c.json<ApiErrorResponse>({ error: 'This Game does not exist' }, 404)
      throw error
    }
  },
)

expansionsRoute.patch(
  '/:gameId{[0-9]+}/expansions/:id{[0-9]+}',
  vValidator('json', UpdateExpansionRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const changes = c.req.valid('json')

    try {
      const [updated] = await createDb(c.env.DB)
        .update(expansions)
        .set(changes)
        .where(isExpansionOfGame(Number(c.req.param('gameId')), Number(c.req.param('id'))))
        .returning(EXPANSION_COLUMNS)
      if (!updated)
        return c.json<ApiErrorResponse>({ error: 'This Expansion does not exist' }, 404)
      const body: UpdateExpansionResponse = updated
      return c.json(body)
    }
    catch (error) {
      if (isExpansionNameTaken(error))
        return c.json<ApiErrorResponse>({ error: `This Game already has the Expansion ${changes.name}` }, 409)
      throw error
    }
  },
)

expansionsRoute.delete('/:gameId{[0-9]+}/expansions/:id{[0-9]+}', async (c) => {
  const [deleted] = await createDb(c.env.DB)
    .delete(expansions)
    .where(isExpansionOfGame(Number(c.req.param('gameId')), Number(c.req.param('id'))))
    .returning({ id: expansions.id })
  if (!deleted)
    return c.json<ApiErrorResponse>({ error: 'This Expansion does not exist' }, 404)
  return c.body(null, 204)
})

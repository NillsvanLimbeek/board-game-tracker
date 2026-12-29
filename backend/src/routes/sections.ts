import type { ApiErrorResponse, CreateSectionResponse, UpdateSectionResponse } from 'contracts'
import { vValidator } from '@hono/valibot-validator'
import { CreateSectionRequestSchema, UpdateSectionRequestSchema } from 'contracts'
import { createApp } from '../app'
import { createDb } from '../db'
import { isReferenceMissing } from '../db/errors'
import { hasExpansion } from '../db/expansions'
import { sections } from '../db/schema'
import { isSectionOfGame, positionAtEnd, SECTION_COLUMNS } from '../db/sections'

export const sectionsRoute = createApp()

// Any other id can't exist, so it falls through to the app's 404.
sectionsRoute.post(
  '/:gameId{[0-9]+}/sections',
  vValidator('json', CreateSectionRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const gameId = Number(c.req.param('gameId'))
    const { heading, text, expansionId } = c.req.valid('json')
    const db = createDb(c.env.DB)

    if (expansionId !== null && !await hasExpansion(db, gameId, expansionId))
      return c.json<ApiErrorResponse>({ error: 'This Expansion does not exist' }, 404)

    try {
      const [created] = await db
        .insert(sections)
        .values({
          gameId,
          heading,
          text,
          expansionId,
          position: positionAtEnd(gameId),
        })
        .returning(SECTION_COLUMNS)
      const body: CreateSectionResponse = created!
      return c.json(body, 201)
    }
    catch (error) {
      if (isReferenceMissing(error))
        return c.json<ApiErrorResponse>({ error: 'This Game or Expansion does not exist' }, 404)
      throw error
    }
  },
)

sectionsRoute.put(
  '/:gameId{[0-9]+}/sections/:id{[0-9]+}',
  vValidator('json', UpdateSectionRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const gameId = Number(c.req.param('gameId'))
    const { heading, text, expansionId } = c.req.valid('json')
    const db = createDb(c.env.DB)

    if (expansionId !== null && !await hasExpansion(db, gameId, expansionId))
      return c.json<ApiErrorResponse>({ error: 'This Expansion does not exist' }, 404)

    try {
      const [updated] = await db
        .update(sections)
        .set({ heading, text, expansionId })
        .where(isSectionOfGame(gameId, Number(c.req.param('id'))))
        .returning(SECTION_COLUMNS)
      if (!updated)
        return c.json<ApiErrorResponse>({ error: 'This Section does not exist' }, 404)
      const body: UpdateSectionResponse = updated
      return c.json(body)
    }
    catch (error) {
      // The Expansion was deleted since the check above.
      if (isReferenceMissing(error))
        return c.json<ApiErrorResponse>({ error: 'This Expansion does not exist' }, 404)
      throw error
    }
  },
)

sectionsRoute.delete('/:gameId{[0-9]+}/sections/:id{[0-9]+}', async (c) => {
  const [deleted] = await createDb(c.env.DB)
    .delete(sections)
    .where(isSectionOfGame(Number(c.req.param('gameId')), Number(c.req.param('id'))))
    .returning({ id: sections.id })
  if (!deleted)
    return c.json<ApiErrorResponse>({ error: 'This Section does not exist' }, 404)
  return c.body(null, 204)
})

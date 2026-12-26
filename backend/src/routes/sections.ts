import type { ApiErrorResponse, CreateSectionResponse, UpdateSectionResponse } from 'contracts'
import { vValidator } from '@hono/valibot-validator'
import { CreateSectionRequestSchema, UpdateSectionRequestSchema } from 'contracts'
import { createApp } from '../app'
import { createDb } from '../db'
import { isReferenceMissing } from '../db/errors'
import { sections } from '../db/schema'
import { isSectionOfGame, SECTION_COLUMNS } from '../db/sections'

export const sectionsRoute = createApp()

// Any other id can't exist, so it falls through to the app's 404.
sectionsRoute.post(
  '/:gameId{[0-9]+}/sections',
  vValidator('json', CreateSectionRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const { heading, text } = c.req.valid('json')

    try {
      const [created] = await createDb(c.env.DB)
        .insert(sections)
        .values({
          gameId: Number(c.req.param('gameId')),
          heading,
          text,
        })
        .returning(SECTION_COLUMNS)
      const body: CreateSectionResponse = created!
      return c.json(body, 201)
    }
    catch (error) {
      if (isReferenceMissing(error))
        return c.json<ApiErrorResponse>({ error: 'This Game does not exist' }, 404)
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
    const { heading, text } = c.req.valid('json')

    const [updated] = await createDb(c.env.DB)
      .update(sections)
      .set({ heading, text })
      .where(isSectionOfGame(Number(c.req.param('gameId')), Number(c.req.param('id'))))
      .returning(SECTION_COLUMNS)
    if (!updated)
      return c.json<ApiErrorResponse>({ error: 'This Section does not exist' }, 404)
    const body: UpdateSectionResponse = updated
    return c.json(body)
  },
)

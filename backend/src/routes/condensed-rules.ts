import type { ApiErrorResponse, StartCondensedRulesResponse } from 'contracts'
import { vValidator } from '@hono/valibot-validator'
import { StartCondensedRulesRequestSchema } from 'contracts'
import { sql } from 'drizzle-orm'
import { createApp } from '../app'
import { createDb } from '../db'
import { isReferenceMissing } from '../db/errors'
import { sections } from '../db/schema'
import { sectionsOfGame } from '../db/sections'

export const condensedRulesRoute = createApp()

// Any other id can't exist, so it falls through to the app's 404.
condensedRulesRoute.post(
  '/:gameId{[0-9]+}/condensed-rules',
  vValidator('json', StartCondensedRulesRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const gameId = Number(c.req.param('gameId'))
    const { headings } = c.req.valid('json')
    const db = createDb(c.env.DB)

    try {
      // One statement, so starting on two devices at once can't add the Sections twice.
      // The values are in the order of the columns in `schema.ts`: id, game_id, heading, text, expansion_id.
      const added = await db.insert(sections)
        .select(sql`
          select null, ${gameId}, value, '', null
          from json_each(${JSON.stringify(headings)})
          where not exists (select 1 from ${sections} where ${sections.gameId} = ${gameId})
          order by key
        `)
        .returning({ id: sections.id })
      if (added.length === 0)
        return c.json<ApiErrorResponse>({ error: 'This Game already has Condensed rules' }, 409)
      const body: StartCondensedRulesResponse = await sectionsOfGame(db, gameId)
      return c.json(body, 201)
    }
    catch (error) {
      if (isReferenceMissing(error))
        return c.json<ApiErrorResponse>({ error: 'This Game does not exist' }, 404)
      throw error
    }
  },
)

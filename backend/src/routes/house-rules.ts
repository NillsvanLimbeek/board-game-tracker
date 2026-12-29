import type { ApiErrorResponse, CreateHouseRuleResponse, SwitchHouseRuleResponse, UpdateHouseRuleResponse } from 'contracts'
import { vValidator } from '@hono/valibot-validator'
import { CreateHouseRuleRequestSchema, SwitchHouseRuleRequestSchema, UpdateHouseRuleRequestSchema } from 'contracts'
import { createApp } from '../app'
import { createDb } from '../db'
import { isReferenceMissing } from '../db/errors'
import { HOUSE_RULE_COLUMNS, isHouseRuleOfGame } from '../db/house-rules'
import { houseRules } from '../db/schema'
import { hasSection } from '../db/sections'

export const houseRulesRoute = createApp()

// Any other id can't exist, so it falls through to the app's 404.
houseRulesRoute.post(
  '/:gameId{[0-9]+}/house-rules',
  vValidator('json', CreateHouseRuleRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const gameId = Number(c.req.param('gameId'))
    const { text, sectionId } = c.req.valid('json')
    const db = createDb(c.env.DB)

    if (sectionId !== null && !await hasSection(db, gameId, sectionId))
      return c.json<ApiErrorResponse>({ error: 'This Section does not exist' }, 404)

    try {
      const [created] = await db
        .insert(houseRules)
        .values({ gameId, text, sectionId })
        .returning(HOUSE_RULE_COLUMNS)
      const body: CreateHouseRuleResponse = created!
      return c.json(body, 201)
    }
    catch (error) {
      if (isReferenceMissing(error))
        return c.json<ApiErrorResponse>({ error: 'This Game or Section does not exist' }, 404)
      throw error
    }
  },
)

houseRulesRoute.put(
  '/:gameId{[0-9]+}/house-rules/:id{[0-9]+}',
  vValidator('json', UpdateHouseRuleRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const gameId = Number(c.req.param('gameId'))
    const { text, sectionId } = c.req.valid('json')
    const db = createDb(c.env.DB)

    if (sectionId !== null && !await hasSection(db, gameId, sectionId))
      return c.json<ApiErrorResponse>({ error: 'This Section does not exist' }, 404)

    try {
      const [updated] = await db
        .update(houseRules)
        .set({ text, sectionId })
        .where(isHouseRuleOfGame(gameId, Number(c.req.param('id'))))
        .returning(HOUSE_RULE_COLUMNS)
      if (!updated)
        return c.json<ApiErrorResponse>({ error: 'This House rule does not exist' }, 404)
      const body: UpdateHouseRuleResponse = updated
      return c.json(body)
    }
    catch (error) {
      // The Section was deleted since the check above.
      if (isReferenceMissing(error))
        return c.json<ApiErrorResponse>({ error: 'This Section does not exist' }, 404)
      throw error
    }
  },
)

houseRulesRoute.patch(
  '/:gameId{[0-9]+}/house-rules/:id{[0-9]+}',
  vValidator('json', SwitchHouseRuleRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const { active } = c.req.valid('json')
    const [switched] = await createDb(c.env.DB)
      .update(houseRules)
      .set({ active })
      .where(isHouseRuleOfGame(Number(c.req.param('gameId')), Number(c.req.param('id'))))
      .returning(HOUSE_RULE_COLUMNS)
    if (!switched)
      return c.json<ApiErrorResponse>({ error: 'This House rule does not exist' }, 404)
    const body: SwitchHouseRuleResponse = switched
    return c.json(body)
  },
)

houseRulesRoute.delete('/:gameId{[0-9]+}/house-rules/:id{[0-9]+}', async (c) => {
  const [deleted] = await createDb(c.env.DB)
    .delete(houseRules)
    .where(isHouseRuleOfGame(Number(c.req.param('gameId')), Number(c.req.param('id'))))
    .returning({ id: houseRules.id })
  if (!deleted)
    return c.json<ApiErrorResponse>({ error: 'This House rule does not exist' }, 404)
  return c.body(null, 204)
})

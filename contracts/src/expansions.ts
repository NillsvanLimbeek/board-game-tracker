import * as v from 'valibot'

export const ExpansionSchema = v.object({
  id: v.number(),
  name: v.string(),
  /** Whether it's among the Game's Active expansions. */
  active: v.boolean(),
})

export type Expansion = v.InferOutput<typeof ExpansionSchema>

/** An Expansion's name as sent to the API. */
export const ExpansionNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty('Enter a name'),
)

/** `POST /api/games/:id/expansions` */
export const CreateExpansionRequestSchema = v.object({
  name: ExpansionNameSchema,
})

export type CreateExpansionRequest = v.InferInput<typeof CreateExpansionRequestSchema>

/** `POST /api/games/:id/expansions` 201: the created Expansion. */
export const CreateExpansionResponseSchema = ExpansionSchema

export type CreateExpansionResponse = v.InferOutput<typeof CreateExpansionResponseSchema>

/**
 * `PATCH /api/games/:gameId/expansions/:id`: only the fields to change, so renaming on one
 * device can't undo a switch flipped on another.
 */
export const UpdateExpansionRequestSchema = v.pipe(
  v.object({
    name: v.optional(ExpansionNameSchema),
    active: v.optional(v.boolean()),
  }),
  v.check(({ name, active }) => name !== undefined || active !== undefined, 'Nothing to change'),
)

export type UpdateExpansionRequest = v.InferInput<typeof UpdateExpansionRequestSchema>

/** `PATCH /api/games/:gameId/expansions/:id` 200: the updated Expansion. */
export const UpdateExpansionResponseSchema = ExpansionSchema

export type UpdateExpansionResponse = v.InferOutput<typeof UpdateExpansionResponseSchema>

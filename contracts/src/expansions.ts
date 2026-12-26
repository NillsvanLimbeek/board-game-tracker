import * as v from 'valibot'

export const ExpansionSchema = v.object({
  id: v.number(),
  name: v.string(),
  active: v.boolean(),
})

export type Expansion = v.InferOutput<typeof ExpansionSchema>

export const ExpansionNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty('Enter a name'),
)

export const CreateExpansionRequestSchema = v.object({
  name: ExpansionNameSchema,
})

export type CreateExpansionRequest = v.InferInput<typeof CreateExpansionRequestSchema>

export const CreateExpansionResponseSchema = ExpansionSchema

export type CreateExpansionResponse = v.InferOutput<typeof CreateExpansionResponseSchema>

/** Only the fields to change, so renaming on one device can't undo a switch flipped on another. */
export const UpdateExpansionRequestSchema = v.pipe(
  v.object({
    name: v.optional(ExpansionNameSchema),
    active: v.optional(v.boolean()),
  }),
  v.check(({ name, active }) => name !== undefined || active !== undefined, 'Nothing to change'),
)

export type UpdateExpansionRequest = v.InferInput<typeof UpdateExpansionRequestSchema>

export const UpdateExpansionResponseSchema = ExpansionSchema

export type UpdateExpansionResponse = v.InferOutput<typeof UpdateExpansionResponseSchema>

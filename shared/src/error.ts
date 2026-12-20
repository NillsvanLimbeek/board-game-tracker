import * as v from 'valibot'

/** Body of every failed API response. */
export const ApiErrorResponseSchema = v.object({
  error: v.string(),
})

export type ApiErrorResponse = v.InferOutput<typeof ApiErrorResponseSchema>

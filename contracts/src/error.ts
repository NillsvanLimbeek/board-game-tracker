import * as v from 'valibot'

export const ApiErrorResponseSchema = v.object({
  error: v.string(),
})

export type ApiErrorResponse = v.InferOutput<typeof ApiErrorResponseSchema>

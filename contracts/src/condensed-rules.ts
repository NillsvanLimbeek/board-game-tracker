import * as v from 'valibot'

export const SectionSchema = v.object({
  id: v.number(),
  heading: v.string(),
  /** Markdown; empty until it's written. */
  text: v.string(),
})

export type Section = v.InferOutput<typeof SectionSchema>

/** A Section's heading as sent to the API. */
export const SectionHeadingSchema = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty('Add a heading. It becomes this section\'s chip.'),
)

/** `POST /api/games/:id/condensed-rules`: the headings of the first Sections, in order. */
export const StartCondensedRulesRequestSchema = v.object({
  headings: v.pipe(
    v.array(SectionHeadingSchema),
    v.nonEmpty('Condensed rules need at least one Section'),
  ),
})

export type StartCondensedRulesRequest = v.InferInput<typeof StartCondensedRulesRequestSchema>

/** `POST /api/games/:id/condensed-rules` 201: the Sections, in order. */
export const StartCondensedRulesResponseSchema = v.array(SectionSchema)

export type StartCondensedRulesResponse = v.InferOutput<typeof StartCondensedRulesResponseSchema>

/** A Section's fields as sent to the API, to add or change one. */
export const SectionRequestSchema = v.object({
  heading: SectionHeadingSchema,
  text: v.string(),
})

export type SectionRequest = v.InferInput<typeof SectionRequestSchema>

/** `POST /api/games/:id/sections` */
export const CreateSectionRequestSchema = SectionRequestSchema

export type CreateSectionRequest = v.InferInput<typeof CreateSectionRequestSchema>

/** `POST /api/games/:id/sections` 201: the created Section, which comes last. */
export const CreateSectionResponseSchema = SectionSchema

export type CreateSectionResponse = v.InferOutput<typeof CreateSectionResponseSchema>

/** `PUT /api/games/:gameId/sections/:id` */
export const UpdateSectionRequestSchema = SectionRequestSchema

export type UpdateSectionRequest = v.InferInput<typeof UpdateSectionRequestSchema>

/** `PUT /api/games/:gameId/sections/:id` 200: the updated Section. */
export const UpdateSectionResponseSchema = SectionSchema

export type UpdateSectionResponse = v.InferOutput<typeof UpdateSectionResponseSchema>

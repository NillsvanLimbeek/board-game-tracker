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
  v.nonEmpty('Enter a heading'),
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

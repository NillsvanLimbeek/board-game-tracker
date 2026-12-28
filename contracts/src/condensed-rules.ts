import * as v from 'valibot'

export const SectionSchema = v.object({
  id: v.number(),
  heading: v.string(),
  /** Markdown. */
  text: v.string(),
  /** Null for the base game. */
  expansionId: v.nullable(v.number()),
})

export type Section = v.InferOutput<typeof SectionSchema>

export const SectionHeadingSchema = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty('Add a heading. It becomes this section\'s chip.'),
)

export const StartCondensedRulesRequestSchema = v.object({
  headings: v.pipe(
    v.array(SectionHeadingSchema),
    v.nonEmpty('Condensed rules need at least one Section'),
  ),
})

export type StartCondensedRulesRequest = v.InferInput<typeof StartCondensedRulesRequestSchema>

export const StartCondensedRulesResponseSchema = v.array(SectionSchema)

export type StartCondensedRulesResponse = v.InferOutput<typeof StartCondensedRulesResponseSchema>

export const OrderSectionsRequestSchema = v.object({
  sectionIds: v.array(v.pipe(v.number(), v.integer())),
})

export type OrderSectionsRequest = v.InferInput<typeof OrderSectionsRequestSchema>

export const OrderSectionsResponseSchema = v.array(SectionSchema)

export type OrderSectionsResponse = v.InferOutput<typeof OrderSectionsResponseSchema>

export const SectionRequestSchema = v.object({
  heading: SectionHeadingSchema,
  text: v.string(),
  expansionId: v.nullable(v.number()),
})

export type SectionRequest = v.InferInput<typeof SectionRequestSchema>

export const CreateSectionRequestSchema = SectionRequestSchema

export type CreateSectionRequest = v.InferInput<typeof CreateSectionRequestSchema>

export const CreateSectionResponseSchema = SectionSchema

export type CreateSectionResponse = v.InferOutput<typeof CreateSectionResponseSchema>

export const UpdateSectionRequestSchema = SectionRequestSchema

export type UpdateSectionRequest = v.InferInput<typeof UpdateSectionRequestSchema>

export const UpdateSectionResponseSchema = SectionSchema

export type UpdateSectionResponse = v.InferOutput<typeof UpdateSectionResponseSchema>

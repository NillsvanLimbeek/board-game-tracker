import * as v from 'valibot'

export const HouseRuleSchema = v.object({
  id: v.number(),
  /** Markdown. */
  text: v.string(),
  /** Null for the whole game. */
  sectionId: v.nullable(v.number()),
  /** Its own, whatever its Section has. Null for the base game. */
  expansionId: v.nullable(v.number()),
  active: v.boolean(),
})

export type HouseRule = v.InferOutput<typeof HouseRuleSchema>

export const HouseRuleRequestSchema = v.object({
  text: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty('Write your rule first.'),
  ),
  sectionId: v.nullable(v.number()),
  expansionId: v.nullable(v.number()),
})

export type HouseRuleRequest = v.InferInput<typeof HouseRuleRequestSchema>

export const CreateHouseRuleRequestSchema = HouseRuleRequestSchema

export type CreateHouseRuleRequest = v.InferInput<typeof CreateHouseRuleRequestSchema>

export const CreateHouseRuleResponseSchema = HouseRuleSchema

export type CreateHouseRuleResponse = v.InferOutput<typeof CreateHouseRuleResponseSchema>

export const UpdateHouseRuleRequestSchema = HouseRuleRequestSchema

export type UpdateHouseRuleRequest = v.InferInput<typeof UpdateHouseRuleRequestSchema>

export const UpdateHouseRuleResponseSchema = HouseRuleSchema

export type UpdateHouseRuleResponse = v.InferOutput<typeof UpdateHouseRuleResponseSchema>

/** Apart from the rest, so editing on one device can't undo a switch flipped on another. */
export const SwitchHouseRuleRequestSchema = v.object({
  active: v.boolean(),
})

export type SwitchHouseRuleRequest = v.InferInput<typeof SwitchHouseRuleRequestSchema>

export const SwitchHouseRuleResponseSchema = HouseRuleSchema

export type SwitchHouseRuleResponse = v.InferOutput<typeof SwitchHouseRuleResponseSchema>

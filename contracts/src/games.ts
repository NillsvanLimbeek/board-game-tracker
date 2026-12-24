import * as v from 'valibot'
import { SectionSchema } from './condensed-rules'
import { ExpansionSchema } from './expansions'
import { DIFFICULTY_RANGE_MESSAGE } from './lib/constants/games'
import { TagNameSchema, TagSchema } from './tags'

export const GameSchema = v.object({
  id: v.number(),
  name: v.string(),
  difficulty: v.nullable(v.number()),
  tags: v.array(TagSchema),
  /** In the order they were added. */
  expansions: v.array(ExpansionSchema),
  /** The Condensed rules, in order; empty while the Game has none. */
  sections: v.array(SectionSchema),
})

export type Game = v.InferOutput<typeof GameSchema>

/** `GET /api/games` */
export const ListGamesResponseSchema = v.array(GameSchema)

export type ListGamesResponse = v.InferOutput<typeof ListGamesResponseSchema>

/** At most two decimals, like BoardGameGeek weights (allowing for float error: 2.3 * 100 is 229.99…). */
function hasAtMostTwoDecimals(value: number): boolean {
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-9
}

/** A Difficulty as sent to the API: 1 to 5 with at most two decimals, or null for none. */
export const DifficultySchema = v.nullable(v.pipe(
  v.number(DIFFICULTY_RANGE_MESSAGE),
  v.minValue(1, DIFFICULTY_RANGE_MESSAGE),
  v.maxValue(5, DIFFICULTY_RANGE_MESSAGE),
  v.check(hasAtMostTwoDecimals, 'Use at most two decimals'),
))

/** A Game's name as sent to the API. */
export const GameNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty('Enter a name'),
)

/** `POST /api/games` */
export const CreateGameRequestSchema = v.object({
  name: GameNameSchema,
  difficulty: v.optional(DifficultySchema),
  tags: v.optional(v.array(TagNameSchema)),
})

export type CreateGameRequest = v.InferInput<typeof CreateGameRequestSchema>

/** `POST /api/games` 201: the created Game. */
export const CreateGameResponseSchema = GameSchema

export type CreateGameResponse = v.InferOutput<typeof CreateGameResponseSchema>

/** `PUT /api/games/:id`: every field, as each one replaces the Game's current value. */
export const UpdateGameRequestSchema = v.object({
  name: GameNameSchema,
  difficulty: DifficultySchema,
  tags: v.array(TagNameSchema),
})

export type UpdateGameRequest = v.InferInput<typeof UpdateGameRequestSchema>

/** `PUT /api/games/:id` 200: the updated Game. */
export const UpdateGameResponseSchema = GameSchema

export type UpdateGameResponse = v.InferOutput<typeof UpdateGameResponseSchema>

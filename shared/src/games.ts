import * as v from 'valibot'
import { DIFFICULTY_RANGE_MESSAGE } from './lib/constants/games'
import { TagNameSchema, TagSchema } from './tags'

export const GameSchema = v.object({
  id: v.number(),
  name: v.string(),
  /** BoardGameGeek weight (1–5); null until it has been looked up. */
  difficulty: v.nullable(v.number()),
  tags: v.array(TagSchema),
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

/** `POST /api/games` */
export const CreateGameRequestSchema = v.object({
  name: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty('Enter a name'),
  ),
  difficulty: v.optional(DifficultySchema),
  /** Names: one that matches an existing Tag, ignoring case, reuses it; the rest create new Tags. */
  tags: v.optional(v.array(TagNameSchema)),
})

export type CreateGameRequest = v.InferInput<typeof CreateGameRequestSchema>

/** `POST /api/games` 201: the created Game. */
export const CreateGameResponseSchema = GameSchema

export type CreateGameResponse = v.InferOutput<typeof CreateGameResponseSchema>

import * as v from 'valibot'
import { SectionSchema } from './condensed-rules'
import { ExpansionSchema } from './expansions'
import { HouseRuleSchema } from './house-rules'
import { DIFFICULTY_RANGE_MESSAGE, PLAYER_COUNT_RANGE_MESSAGE } from './lib/constants/games'
import { TagNameSchema, TagSchema } from './tags'

export const GameSchema = v.object({
  id: v.number(),
  name: v.string(),
  minPlayers: v.nullable(v.number()),
  maxPlayers: v.nullable(v.number()),
  difficulty: v.nullable(v.number()),
  tags: v.array(TagSchema),
  expansions: v.array(ExpansionSchema),
  sections: v.array(SectionSchema),
  houseRules: v.array(HouseRuleSchema),
})

export type Game = v.InferOutput<typeof GameSchema>

export const ListGamesResponseSchema = v.array(GameSchema)

export type ListGamesResponse = v.InferOutput<typeof ListGamesResponseSchema>

/** Allows for float error: 2.3 * 100 is 229.99… */
function hasAtMostTwoDecimals(value: number): boolean {
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-9
}

export const DifficultySchema = v.nullable(v.pipe(
  v.number(DIFFICULTY_RANGE_MESSAGE),
  v.minValue(1, DIFFICULTY_RANGE_MESSAGE),
  v.maxValue(5, DIFFICULTY_RANGE_MESSAGE),
  v.check(hasAtMostTwoDecimals, 'Use at most two decimals'),
))

const PlayerCountEndSchema = v.nullable(v.pipe(
  v.number(PLAYER_COUNT_RANGE_MESSAGE),
  v.safeInteger(PLAYER_COUNT_RANGE_MESSAGE),
  v.minValue(1, PLAYER_COUNT_RANGE_MESSAGE),
))

export const PlayerCountSchema = v.pipe(
  v.object({
    minPlayers: PlayerCountEndSchema,
    maxPlayers: PlayerCountEndSchema,
  }),
  v.forward(v.check(
    ({ minPlayers, maxPlayers }) => minPlayers !== null || maxPlayers === null,
    'Fill in the minimum too',
  ), ['minPlayers']),
  v.forward(v.check(
    ({ minPlayers, maxPlayers }) => maxPlayers !== null || minPlayers === null,
    'Fill in the maximum too',
  ), ['maxPlayers']),
  v.forward(v.check(
    ({ minPlayers, maxPlayers }) => minPlayers === null || maxPlayers === null || maxPlayers >= minPlayers,
    'Can\'t be below the minimum',
  ), ['maxPlayers']),
)

export const GameNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty('Enter a name'),
)

export const CreateGameRequestSchema = v.intersect([
  v.object({
    name: GameNameSchema,
    difficulty: v.optional(DifficultySchema),
    tags: v.optional(v.array(TagNameSchema)),
  }),
  v.pipe(
    v.object({
      minPlayers: v.optional(PlayerCountEndSchema, null),
      maxPlayers: v.optional(PlayerCountEndSchema, null),
    }),
    PlayerCountSchema,
  ),
])

export type CreateGameRequest = v.InferInput<typeof CreateGameRequestSchema>

export const CreateGameResponseSchema = GameSchema

export type CreateGameResponse = v.InferOutput<typeof CreateGameResponseSchema>

export const UpdateGameRequestSchema = v.intersect([
  v.object({
    name: GameNameSchema,
    difficulty: DifficultySchema,
    tags: v.array(TagNameSchema),
  }),
  PlayerCountSchema,
])

export type UpdateGameRequest = v.InferInput<typeof UpdateGameRequestSchema>

export const UpdateGameResponseSchema = GameSchema

export type UpdateGameResponse = v.InferOutput<typeof UpdateGameResponseSchema>

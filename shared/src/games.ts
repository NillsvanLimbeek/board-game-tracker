import * as v from 'valibot'

export const GameSchema = v.object({
  id: v.number(),
  name: v.string(),
  /** BoardGameGeek weight (1–5); null until it has been looked up. */
  difficulty: v.nullable(v.number()),
})

export type Game = v.InferOutput<typeof GameSchema>

/** `GET /api/games` */
export const ListGamesResponseSchema = v.array(GameSchema)

export type ListGamesResponse = v.InferOutput<typeof ListGamesResponseSchema>

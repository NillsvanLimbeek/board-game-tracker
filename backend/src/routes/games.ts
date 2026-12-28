import type { ApiErrorResponse, CreateGameResponse, Game, ListGamesResponse, UpdateGameResponse } from 'contracts'
import { vValidator } from '@hono/valibot-validator'
import { CreateGameRequestSchema, UpdateGameRequestSchema } from 'contracts'
import { eq } from 'drizzle-orm'
import { createApp } from '../app'
import { createDb } from '../db'
import { EXPANSION_COLUMNS, expansionsOfGame } from '../db/expansions'
import { isGameNameTaken, lower } from '../db/names'
import { expansions, games, gameTags, sections, tags } from '../db/schema'
import { SECTION_COLUMNS, SECTION_ORDER, sectionsOfGame } from '../db/sections'
import { attachTags, deleteUnusedTags, TAG_COLUMNS, tagsOfGame } from '../db/tags'

// `satisfies` on the literal also rejects columns the contract doesn't have.
const GAME_COLUMNS = {
  id: games.id,
  name: games.name,
  minPlayers: games.minPlayers,
  maxPlayers: games.maxPlayers,
  difficulty: games.difficulty,
} satisfies Record<keyof Omit<Game, 'tags' | 'expansions' | 'sections'>, unknown>

export const gamesRoute = createApp()

gamesRoute.get('/', async (c) => {
  const db = createDb(c.env.DB)
  const [gameRows, carriedTags, ownedExpansions, writtenSections] = await db.batch([
    db.select(GAME_COLUMNS).from(games),
    db.select({ gameId: gameTags.gameId, tag: TAG_COLUMNS })
      .from(gameTags)
      .innerJoin(tags, eq(tags.id, gameTags.tagId))
      .orderBy(lower(tags.name)),
    db.select({ gameId: expansions.gameId, expansion: EXPANSION_COLUMNS })
      .from(expansions)
      .orderBy(expansions.id),
    db.select({ gameId: sections.gameId, section: SECTION_COLUMNS })
      .from(sections)
      .orderBy(...SECTION_ORDER),
  ])
  const tagsByGame = Map.groupBy(carriedTags, ({ gameId }) => gameId)
  const expansionsByGame = Map.groupBy(ownedExpansions, ({ gameId }) => gameId)
  const sectionsByGame = Map.groupBy(writtenSections, ({ gameId }) => gameId)
  const body: ListGamesResponse = gameRows.map(game => ({
    ...game,
    tags: tagsByGame.get(game.id)?.map(({ tag }) => tag) ?? [],
    expansions: expansionsByGame.get(game.id)?.map(({ expansion }) => expansion) ?? [],
    sections: sectionsByGame.get(game.id)?.map(({ section }) => section) ?? [],
  }))
  return c.json(body)
})

gamesRoute.post(
  '/',
  vValidator('json', CreateGameRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const { name, minPlayers, maxPlayers, difficulty, tags: tagNames = [] } = c.req.valid('json')
    const db = createDb(c.env.DB)

    const insertGame = db.insert(games)
      .values({
        name,
        minPlayers,
        maxPlayers,
        difficulty: difficulty ?? null,
      })
      .returning(GAME_COLUMNS)

    try {
      // A batch is one transaction, so a taken name leaves the Tags alone too.
      const [[created]] = await db.batch([
        insertGame,
        ...attachTags(db, eq(lower(games.name), lower(name)), tagNames),
      ])
      const body: CreateGameResponse = {
        ...created!,
        tags: await tagsOfGame(db, created!.id),
        expansions: [],
        sections: [],
      }
      return c.json(body, 201)
    }
    catch (error) {
      if (isGameNameTaken(error))
        return c.json<ApiErrorResponse>({ error: `${name} is already in your library` }, 409)
      throw error
    }
  },
)

// Any other id can't exist, so it falls through to the app's 404.
gamesRoute.put(
  '/:id{[0-9]+}',
  vValidator('json', UpdateGameRequestSchema, (result, c) => {
    if (!result.success)
      return c.json<ApiErrorResponse>({ error: result.issues[0].message }, 400)
  }),
  async (c) => {
    const id = Number(c.req.param('id'))
    const { name, minPlayers, maxPlayers, difficulty, tags: tagNames } = c.req.valid('json')
    const db = createDb(c.env.DB)

    try {
      // Tags left unused go last, so one that stays on the Game keeps its id and spelling.
      const [[updated]] = await db.batch([
        db.update(games)
          .set({
            name,
            minPlayers,
            maxPlayers,
            difficulty,
          })
          .where(eq(games.id, id))
          .returning(GAME_COLUMNS),
        db.delete(gameTags).where(eq(gameTags.gameId, id)),
        ...attachTags(db, eq(games.id, id), tagNames),
        deleteUnusedTags(db),
      ])
      if (!updated)
        return c.json<ApiErrorResponse>({ error: 'This Game does not exist' }, 404)
      const body: UpdateGameResponse = {
        ...updated,
        tags: await tagsOfGame(db, id),
        expansions: await expansionsOfGame(db, id),
        sections: await sectionsOfGame(db, id),
      }
      return c.json(body)
    }
    catch (error) {
      if (isGameNameTaken(error))
        return c.json<ApiErrorResponse>({ error: `${name} is already in your library` }, 409)
      throw error
    }
  },
)

gamesRoute.delete('/:id{[0-9]+}', async (c) => {
  const db = createDb(c.env.DB)
  // Deleting the Game takes its Expansions, Sections and `game_tags` rows along, which may leave Tags nobody carries.
  const [[deleted]] = await db.batch([
    db.delete(games)
      .where(eq(games.id, Number(c.req.param('id'))))
      .returning({ id: games.id }),
    deleteUnusedTags(db),
  ])
  if (!deleted)
    return c.json<ApiErrorResponse>({ error: 'This Game does not exist' }, 404)
  return c.body(null, 204)
})

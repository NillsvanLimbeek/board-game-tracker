import type { ApiErrorResponse, CreateGameResponse, Game, ListGamesResponse, Tag } from 'shared'
import { vValidator } from '@hono/valibot-validator'
import { eq, inArray, notInArray } from 'drizzle-orm'
import { CreateGameRequestSchema } from 'shared'
import { createApp } from '../app'
import { createDb } from '../db'
import { isGameNameTaken, lower } from '../db/names'
import { games, gameTags, tags } from '../db/schema'

// `satisfies` on the literal also rejects columns the contract doesn't have.
const GAME_COLUMNS = {
  id: games.id,
  name: games.name,
  difficulty: games.difficulty,
} satisfies Record<keyof Omit<Game, 'tags'>, unknown>

const TAG_COLUMNS = {
  id: tags.id,
  name: tags.name,
} satisfies Record<keyof Tag, unknown>

export const gamesRoute = createApp()

gamesRoute.get('/', async (c) => {
  const db = createDb(c.env.DB)
  const [gameRows, carriedTags] = await db.batch([
    db.select(GAME_COLUMNS).from(games),
    db.select({ gameId: gameTags.gameId, tag: TAG_COLUMNS })
      .from(gameTags)
      .innerJoin(tags, eq(tags.id, gameTags.tagId))
      .orderBy(lower(tags.name)),
  ])
  const tagsByGame = Map.groupBy(carriedTags, ({ gameId }) => gameId)
  const body: ListGamesResponse = gameRows.map(game => ({
    ...game,
    tags: tagsByGame.get(game.id)?.map(({ tag }) => tag) ?? [],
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
    const { name, difficulty, tags: tagNames = [] } = c.req.valid('json')
    const db = createDb(c.env.DB)

    const insertGame = db.insert(games)
      .values({ name, difficulty: difficulty ?? null })
      .returning(GAME_COLUMNS)
    const attachTags = tagNames.length > 0
      ? [
          // Tags that exist already, ignoring case, stay as they are.
          db.insert(tags).values(tagNames.map(name => ({ name }))).onConflictDoNothing(),
          db.insert(gameTags).select(
            db.select({ gameId: games.id, tagId: tags.id })
              .from(games)
              .innerJoin(tags, inArray(lower(tags.name), tagNames.map(lower)))
              .where(eq(lower(games.name), lower(name))),
          ),
        ]
      : []

    try {
      // A batch is one transaction, so a taken name leaves the Tags alone too.
      const [[created]] = await db.batch([insertGame, ...attachTags])
      const body: CreateGameResponse = {
        ...created!,
        tags: await db.select(TAG_COLUMNS)
          .from(tags)
          .innerJoin(gameTags, eq(gameTags.tagId, tags.id))
          .where(eq(gameTags.gameId, created!.id))
          .orderBy(lower(tags.name)),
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
gamesRoute.delete('/:id{[0-9]+}', async (c) => {
  const db = createDb(c.env.DB)
  // Deleting the Game takes its `game_tags` rows along, which may leave Tags nobody carries.
  const [[deleted]] = await db.batch([
    db.delete(games)
      .where(eq(games.id, Number(c.req.param('id'))))
      .returning({ id: games.id }),
    db.delete(tags)
      .where(notInArray(tags.id, db.select({ id: gameTags.tagId }).from(gameTags))),
  ])
  if (!deleted)
    return c.json<ApiErrorResponse>({ error: 'This Game does not exist' }, 404)
  return c.body(null, 204)
})

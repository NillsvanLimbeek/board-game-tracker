import type { Tag } from 'contracts'
import type { SQL } from 'drizzle-orm'
import type { BatchItem } from 'drizzle-orm/batch'
import type { DrizzleD1Database } from 'drizzle-orm/d1'
import { eq, inArray, notInArray } from 'drizzle-orm'
import { lower } from './names'
import { games, gameTags, tags } from './schema'

export const TAG_COLUMNS = {
  id: tags.id,
  name: tags.name,
} satisfies Record<keyof Tag, unknown>

/** The Tags the Game with this id carries, alphabetically. */
export async function tagsOfGame(db: DrizzleD1Database, gameId: number): Promise<Tag[]> {
  return db.select(TAG_COLUMNS)
    .from(tags)
    .innerJoin(gameTags, eq(gameTags.tagId, tags.id))
    .where(eq(gameTags.gameId, gameId))
    .orderBy(lower(tags.name))
}

/** The statements that attach the Tags called `tagNames` to the Game that `isGame` selects, creating those that are new. */
export function attachTags(db: DrizzleD1Database, isGame: SQL, tagNames: string[]): BatchItem<'sqlite'>[] {
  if (tagNames.length === 0)
    return []
  return [
    // Tags that exist already, ignoring case, stay as they are.
    db.insert(tags).values(tagNames.map(name => ({ name }))).onConflictDoNothing(),
    db.insert(gameTags).select(
      db.select({ gameId: games.id, tagId: tags.id })
        .from(games)
        .innerJoin(tags, inArray(lower(tags.name), tagNames.map(lower)))
        .where(isGame),
    ),
  ]
}

/** The statement that deletes the Tags no Game carries. */
export function deleteUnusedTags(db: DrizzleD1Database): BatchItem<'sqlite'> {
  return db.delete(tags)
    .where(notInArray(tags.id, db.select({ id: gameTags.tagId }).from(gameTags)))
}

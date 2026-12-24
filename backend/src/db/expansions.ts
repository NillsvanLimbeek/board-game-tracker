import type { Expansion } from 'contracts'
import type { SQL } from 'drizzle-orm'
import type { DrizzleD1Database } from 'drizzle-orm/d1'
import { and, eq } from 'drizzle-orm'
import { expansions } from './schema'

export const EXPANSION_COLUMNS = {
  id: expansions.id,
  name: expansions.name,
  active: expansions.active,
} satisfies Record<keyof Expansion, unknown>

/** The Expansions of the Game with this id, in the order they were added. */
export async function expansionsOfGame(db: DrizzleD1Database, gameId: number): Promise<Expansion[]> {
  return db.select(EXPANSION_COLUMNS)
    .from(expansions)
    .where(eq(expansions.gameId, gameId))
    .orderBy(expansions.id)
}

/** Selects the Expansion with this id, unless it belongs to another Game. */
export function isExpansionOfGame(gameId: number, id: number): SQL | undefined {
  return and(eq(expansions.id, id), eq(expansions.gameId, gameId))
}

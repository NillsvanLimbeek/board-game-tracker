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

export async function expansionsOfGame(db: DrizzleD1Database, gameId: number): Promise<Expansion[]> {
  return db.select(EXPANSION_COLUMNS)
    .from(expansions)
    .where(eq(expansions.gameId, gameId))
    .orderBy(expansions.id)
}

export async function hasExpansion(db: DrizzleD1Database, gameId: number, id: number): Promise<boolean> {
  const found = await db.select({ id: expansions.id })
    .from(expansions)
    .where(isExpansionOfGame(gameId, id))
  return found.length > 0
}

export function isExpansionOfGame(gameId: number, id: number): SQL | undefined {
  return and(eq(expansions.id, id), eq(expansions.gameId, gameId))
}

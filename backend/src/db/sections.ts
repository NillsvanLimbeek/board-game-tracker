import type { Section } from 'contracts'
import type { SQL } from 'drizzle-orm'
import type { DrizzleD1Database } from 'drizzle-orm/d1'
import { and, eq, sql } from 'drizzle-orm'
import { sections } from './schema'

export const SECTION_COLUMNS = {
  id: sections.id,
  heading: sections.heading,
  text: sections.text,
  expansionId: sections.expansionId,
} satisfies Record<keyof Section, unknown>

export const SECTION_ORDER = [sections.position, sections.id]

export async function sectionsOfGame(db: DrizzleD1Database, gameId: number): Promise<Section[]> {
  return db.select(SECTION_COLUMNS)
    .from(sections)
    .where(eq(sections.gameId, gameId))
    .orderBy(...SECTION_ORDER)
}

export async function hasSection(db: DrizzleD1Database, gameId: number, id: number): Promise<boolean> {
  const found = await db.select({ id: sections.id })
    .from(sections)
    .where(isSectionOfGame(gameId, id))
  return found.length > 0
}

export function isSectionOfGame(gameId: number, id: number): SQL | undefined {
  return and(eq(sections.id, id), eq(sections.gameId, gameId))
}

export function positionAtEnd(gameId: number): SQL {
  return sql`(select coalesce(max(position) + 1, 0) from ${sections} where game_id = ${gameId})`
}

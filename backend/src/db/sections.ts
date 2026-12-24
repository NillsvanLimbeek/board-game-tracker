import type { Section } from 'contracts'
import type { DrizzleD1Database } from 'drizzle-orm/d1'
import { eq } from 'drizzle-orm'
import { sections } from './schema'

export const SECTION_COLUMNS = {
  id: sections.id,
  heading: sections.heading,
  text: sections.text,
} satisfies Record<keyof Section, unknown>

/** The Sections of the Game with this id, in order. */
export async function sectionsOfGame(db: DrizzleD1Database, gameId: number): Promise<Section[]> {
  return db.select(SECTION_COLUMNS)
    .from(sections)
    .where(eq(sections.gameId, gameId))
    .orderBy(sections.id)
}

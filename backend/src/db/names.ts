import type { SQL, SQLWrapper } from 'drizzle-orm'
import { sql } from 'drizzle-orm'
import { isCausedBy } from './errors'

/** Has to match the unique indexes on names in `schema.ts`. */
export function lower(value: SQLWrapper | string): SQL {
  return sql`lower(${value})`
}

export function isGameNameTaken(error: unknown): boolean {
  return isCausedBy(error, 'games_name_lower_unique')
}

export function isExpansionNameTaken(error: unknown): boolean {
  return isCausedBy(error, 'expansions_game_id_name_lower_unique')
}

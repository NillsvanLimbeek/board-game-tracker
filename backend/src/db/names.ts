import type { SQL, SQLWrapper } from 'drizzle-orm'
import { sql } from 'drizzle-orm'
import { isCausedBy } from './errors'

/** `value` folded the way the unique indexes on names fold it, to compare ignoring case. */
export function lower(value: SQLWrapper | string): SQL {
  return sql`lower(${value})`
}

/** Whether a query failed because another Game has the name, ignoring case. */
export function isGameNameTaken(error: unknown): boolean {
  return isCausedBy(error, 'games_name_lower_unique')
}

/** Whether a query failed because the Game has another Expansion with the name, ignoring case. */
export function isExpansionNameTaken(error: unknown): boolean {
  return isCausedBy(error, 'expansions_game_id_name_lower_unique')
}

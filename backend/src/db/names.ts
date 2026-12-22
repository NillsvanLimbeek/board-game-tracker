import type { SQL, SQLWrapper } from 'drizzle-orm'
import { sql } from 'drizzle-orm'

/** `value` folded the way the unique indexes on names fold it, to compare ignoring case. */
export function lower(value: SQLWrapper | string): SQL {
  return sql`lower(${value})`
}

/** Whether a query failed because another Game has the name, ignoring case. Drizzle wraps D1's error. */
export function isGameNameTaken(error: unknown): boolean {
  for (let cause = error; cause instanceof Error; cause = cause.cause) {
    if (cause.message.includes('games_name_lower_unique'))
      return true
  }
  return false
}

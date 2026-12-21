import { sql } from 'drizzle-orm'
import { int, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const games = sqliteTable('games', {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  difficulty: real(),
}, table => [
  // Game names are unique ignoring case. SQLite's lower() only folds ASCII letters.
  uniqueIndex('games_name_lower_unique').on(sql`lower(${table.name})`),
])

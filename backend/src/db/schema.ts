import { int, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const games = sqliteTable('games', {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  difficulty: real(),
})

import { sql } from 'drizzle-orm'
import { index, int, primaryKey, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const games = sqliteTable('games', {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  difficulty: real(),
}, table => [
  // Game names are unique ignoring case. SQLite's lower() only folds ASCII letters.
  uniqueIndex('games_name_lower_unique').on(sql`lower(${table.name})`),
])

export const tags = sqliteTable('tags', {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
}, table => [
  // Unique ignoring case, like Game names.
  uniqueIndex('tags_name_lower_unique').on(sql`lower(${table.name})`),
])

/** Which Games carry which Tags. */
export const gameTags = sqliteTable('game_tags', {
  gameId: int('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  tagId: int('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
}, table => [
  primaryKey({
    columns: [table.gameId, table.tagId],
  }),
])

export const expansions = sqliteTable('expansions', {
  id: int().primaryKey({ autoIncrement: true }),
  gameId: int('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  name: text().notNull(),
  active: int({ mode: 'boolean' }).notNull().default(true),
}, table => [
  // Unique within the Game ignoring case, like Game names.
  uniqueIndex('expansions_game_id_name_lower_unique').on(table.gameId, sql`lower(${table.name})`),
])

/** The Sections of each Game's Condensed rules. */
export const sections = sqliteTable('sections', {
  id: int().primaryKey({ autoIncrement: true }),
  gameId: int('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  heading: text().notNull(),
  text: text().notNull().default(''),
}, table => [
  index('sections_game_id').on(table.gameId),
])

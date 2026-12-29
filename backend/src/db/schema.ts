import { sql } from 'drizzle-orm'
import { index, int, primaryKey, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const games = sqliteTable('games', {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  minPlayers: int('min_players'),
  maxPlayers: int('max_players'),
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

export const sections = sqliteTable('sections', {
  id: int().primaryKey({ autoIncrement: true }),
  gameId: int('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  heading: text().notNull(),
  text: text().notNull().default(''),
  expansionId: int('expansion_id').references(() => expansions.id, { onDelete: 'cascade' }),
  // Sections can share a position, such as those from before it existed. Their ids then decide.
  position: int().notNull().default(0),
}, table => [
  index('sections_game_id').on(table.gameId),
  index('sections_expansion_id').on(table.expansionId),
])

export const houseRules = sqliteTable('house_rules', {
  id: int().primaryKey({ autoIncrement: true }),
  gameId: int('game_id').notNull().references(() => games.id, { onDelete: 'cascade' }),
  text: text().notNull(),
  sectionId: int('section_id').references(() => sections.id, { onDelete: 'set null' }),
  expansionId: int('expansion_id').references(() => expansions.id, { onDelete: 'cascade' }),
  active: int({ mode: 'boolean' }).notNull().default(true),
}, table => [
  index('house_rules_game_id').on(table.gameId),
  index('house_rules_section_id').on(table.sectionId),
  index('house_rules_expansion_id').on(table.expansionId),
])

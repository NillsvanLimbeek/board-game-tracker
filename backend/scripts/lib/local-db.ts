// Shared by the scripts that rewrite the LOCAL D1 database. Every command passes
// --local to wrangler, and the scripts take no options, so there is no way to point
// them at the remote database.
import { execFileSync } from 'node:child_process'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { getTableName, is } from 'drizzle-orm'
import { SQLiteTable } from 'drizzle-orm/sqlite-core'
import * as schema from '../../src/db/schema.ts'

// Resolved from this file, so the scripts work whatever directory they're run from.
const BACKEND_DIR = fileURLToPath(new URL('../..', import.meta.url))
// The state the frontend's Vite plugin shares (see frontend/vite.config.ts). The e2e tests
// set LOCAL_STATE_DIR to use a database of their own.
const LOCAL_STATE_DIR = process.env.LOCAL_STATE_DIR ?? '.wrangler/state'

export type SeedGame = Pick<typeof schema.games.$inferInsert, 'name' | 'minPlayers' | 'maxPlayers' | 'difficulty'>

/** Exits if any option (such as `--remote`) is passed: these scripts only touch local D1. */
export function refuseOptions(script: string, args: string[]): void {
  const options = args.filter(arg => arg.startsWith('--'))
  if (options.length > 0) {
    console.error(`${script} only touches local D1 and takes no options, got: ${options.join(' ')}`)
    process.exit(1)
  }
}

function sqlString(value: string): string {
  return `'${value.replaceAll('\'', '\'\'')}'`
}

export function resetLocalDb(games: SeedGame[]): string[] {
  const tables = Object.values(schema)
    .filter(value => is(value, SQLiteTable))
    .map(table => getTableName(table))

  const statements = [
    // Lets tables be emptied in any order, whatever foreign keys point between them.
    'PRAGMA defer_foreign_keys = ON',
    ...tables.map(table => `DELETE FROM \`${table}\``),
    // Restart AUTOINCREMENT ids, so seeded Games get ids from 1.
    `DELETE FROM sqlite_sequence WHERE name IN (${tables.map(sqlString).join(', ')})`,
    ...games.map(game =>
      `INSERT INTO games (name, min_players, max_players, difficulty) VALUES (${[
        sqlString(game.name),
        game.minPlayers ?? 'NULL',
        game.maxPlayers ?? 'NULL',
        game.difficulty ?? 'NULL',
      ].join(', ')})`),
  ]

  execFileSync(
    'pnpm',
    [
      'exec',
      'wrangler',
      'd1',
      'execute',
      'DB',
      '--local',
      '--persist-to',
      LOCAL_STATE_DIR,
      '--command',
      statements.join('; '),
    ],
    {
      cwd: BACKEND_DIR,
      stdio: ['ignore', 'ignore', 'inherit'],
      env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' },
    },
  )

  return tables
}

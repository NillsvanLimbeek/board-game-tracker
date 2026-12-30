// Shared by the scripts and the e2e tests that rewrite the LOCAL D1 database. It opens
// SQLite files on this machine, so there is no way to point it at the remote database.
import { globSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import { getTableName, is } from 'drizzle-orm'
import { SQLiteTable } from 'drizzle-orm/sqlite-core'
import * as schema from '../../src/db/schema.ts'

// Resolved from this file, so the scripts work whatever directory they're run from.
const BACKEND_DIR = fileURLToPath(new URL('../..', import.meta.url))
// The state the frontend's Vite plugin shares (see frontend/vite.config.ts).
const DEFAULT_STATE_DIR = '.wrangler/state'
const BUSY_TIMEOUT_MS = 5000

const TABLE_NAMES = Object.values(schema)
  .filter(value => is(value, SQLiteTable))
  .map(table => getTableName(table))

export type SeedGame = Pick<typeof schema.games.$inferInsert, 'name' | 'minPlayers' | 'maxPlayers' | 'difficulty'>

/** Someone passing an option such as `--remote` expects more than these scripts do. */
export function refuseOptions(script: string, args: string[]): void {
  const options = args.filter(arg => arg.startsWith('--'))
  if (options.length > 0) {
    console.error(`${script} only touches local D1 and takes no options, got: ${options.join(' ')}`)
    process.exit(1)
  }
}

/** `stateDir` is relative to `backend/`. The layout inside it is Wrangler's own (ADR 0004). */
export function openLocalDb(stateDir: string): DatabaseSync {
  const d1Dir = join(BACKEND_DIR, stateDir, 'v3/d1')
  const files = globSync('*/*.sqlite', { cwd: d1Dir })
    .filter(path => !path.endsWith('metadata.sqlite'))
  if (files.length !== 1)
    throw new Error(`Expected one database in ${d1Dir}, found ${files.length}. Without one, run the migrations first.`)

  return new DatabaseSync(join(d1Dir, files[0]!), {
    // A running server can hold the lock.
    timeout: BUSY_TIMEOUT_MS,
    // Lets tables be emptied in any order, whatever foreign keys point between them.
    enableForeignKeyConstraints: false,
  })
}

export function resetOpenDb(db: DatabaseSync, games: SeedGame[]): void {
  db.exec('BEGIN IMMEDIATE')
  try {
    for (const table of TABLE_NAMES) {
      db.exec(`DELETE FROM \`${table}\``)
      // Restart AUTOINCREMENT ids, so seeded Games get ids from 1.
      db.prepare('DELETE FROM sqlite_sequence WHERE name = ?').run(table)
    }
    const insertGame = db.prepare('INSERT INTO games (name, min_players, max_players, difficulty) VALUES (?, ?, ?, ?)')
    for (const { name, minPlayers = null, maxPlayers = null, difficulty = null } of games) {
      insertGame.run(name, minPlayers, maxPlayers, difficulty)
    }
    db.exec('COMMIT')
  }
  catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function resetLocalDb(games: SeedGame[]): string[] {
  const db = openLocalDb(process.env.LOCAL_STATE_DIR ?? DEFAULT_STATE_DIR)
  try {
    resetOpenDb(db, games)
  }
  finally {
    db.close()
  }
  return TABLE_NAMES
}

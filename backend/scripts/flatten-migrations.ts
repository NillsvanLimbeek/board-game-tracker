// drizzle-kit (1.0) writes each migration to its own folder:
//   drizzle/<timestamp>_<name>/migration.sql
// `wrangler d1 migrations apply` only reads flat .sql files, so this copies each
// one to migrations/<timestamp>_<name>.sql. The migrations/ folder is rebuilt from
// drizzle/ on every run and is not committed; drizzle/ is the source of truth.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const SOURCE_DIR = 'drizzle'
const TARGET_DIR = 'migrations'

rmSync(TARGET_DIR, { recursive: true, force: true })
mkdirSync(TARGET_DIR)

const folders = readdirSync(SOURCE_DIR, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort()

for (const folder of folders) {
  const source = join(SOURCE_DIR, folder, 'migration.sql')
  if (!existsSync(source))
    throw new Error(`Expected ${source} to exist`)
  copyFileSync(source, join(TARGET_DIR, `${folder}.sql`))
}

console.log(`Flattened ${folders.length} migration(s) from ${SOURCE_DIR}/ into ${TARGET_DIR}/`)

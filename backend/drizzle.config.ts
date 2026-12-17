import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { defineConfig } from 'drizzle-kit'
import 'dotenv/config'

const LOCAL_D1_DIR = '.wrangler/state/v3/d1/miniflare-D1DatabaseObject'

// Wrangler keeps the local D1 database as a SQLite file under .wrangler/.
// Run `pnpm db:init:local` once to create it.
function localD1Path() {
  const file = readdirSync(LOCAL_D1_DIR, { withFileTypes: true }).find(entry => entry.isFile() && entry.name.endsWith('.sqlite') && entry.name !== 'metadata.sqlite')
  if (!file)
    throw new Error(`No local D1 database found in ${LOCAL_D1_DIR}. Run \`pnpm db:init:local\` first.`)
  return join(LOCAL_D1_DIR, file.name)
}

const base = {
  out: './drizzle',
  schema: './src/db/schema.ts',
  dialect: 'sqlite',
} as const

// DB_TARGET=remote talks to the Cloudflare D1 database over HTTP (see .env.example).
// Otherwise drizzle-kit works against the local database used by `pnpm dev`.
export default process.env.DB_TARGET === 'remote'
  ? defineConfig({
      ...base,
      driver: 'd1-http',
      dbCredentials: {
        accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
        databaseId: process.env.CLOUDFLARE_DATABASE_ID!,
        token: process.env.CLOUDFLARE_D1_TOKEN!,
      },
    })
  : defineConfig({
      ...base,
      dbCredentials: { url: `file:${localD1Path()}` },
    })

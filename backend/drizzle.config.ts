import process from 'node:process'
import { defineConfig } from 'drizzle-kit'
import 'dotenv/config'

// `drizzle-kit generate` only uses `schema` and `out`; migrations are applied with
// wrangler (see scripts/flatten-migrations.ts). The d1-http credentials are only
// needed for `drizzle-kit studio` against the remote database (see .env.example).
export default defineConfig({
  out: './drizzle',
  schema: './src/db/schema.ts',
  dialect: 'sqlite',
  driver: 'd1-http',
  dbCredentials: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
    databaseId: process.env.CLOUDFLARE_DATABASE_ID!,
    token: process.env.CLOUDFLARE_D1_TOKEN!,
  },
})

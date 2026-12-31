# board-game-tracker

A personal app for looking up board game rules at the table: official Rulebooks, hand-written Condensed rules and House rules side by side.

So far it covers the Library: adding, editing and deleting Games, giving them a player count, a Difficulty, Tags and Expansions, and searching and filtering them. Each Game's Condensed rules can be started and read, but not written yet. Rulebooks, House rules and Game plugins are still to come.

[`GLOSSARY.md`](GLOSSARY.md) defines these terms, [`docs/adr/`](docs/adr/) records the design decisions, and [`CODING_STANDARDS.md`](CODING_STANDARDS.md) describes how the code is written.

## Setup

You need Node (the version in `.node-version`) and pnpm (the version in `package.json`).

```sh
pnpm install
pnpm db:migrate:local   # creates the local database
```

### Development

Serves the SPA and the API together.

```sh
pnpm dev
```

### Production build

Type-checks the frontend and builds the SPA and the Worker.

```sh
pnpm build
```

### Unit tests

Vitest, in watch mode, on the frontend and the ESLint rules. Add `--run` to run them once.

```sh
pnpm test:unit
# One spec
pnpm test:unit GameRow.spec.ts
# Only the ESLint rules, or only the frontend
pnpm test:unit --project=eslint-rules
pnpm test:unit --project=frontend
```

### End-to-end tests

Playwright, on the projects in `frontend/playwright.config.ts`. A run first builds the app and then tests that build, so you can keep changing the app's source meanwhile. Leave `frontend/e2e/` and the database schema alone until it ends: the tests load those as they go. Each checkout does one run at a time; for two side by side, use two git worktrees.

```sh
# Once: install the browsers
pnpm --filter frontend exec playwright install

# All projects
pnpm test:e2e
# One project: api, phone-chromium, phone-webkit or desktop-firefox
pnpm test:e2e --project=phone-chromium
# One spec from frontend/e2e/
pnpm test:e2e search.spec.ts
# Step through the tests in Playwright's inspector
pnpm test:e2e --debug
```

- **`api`:** the `*-api.spec.ts` files, whose tests never open a page.
- **`phone-chromium` and `phone-webkit`:** every test that opens a page, except those tagged `@desktop`.
- **`desktop-firefox`:** only the tests tagged `@also-desktop` or `@desktop`, for what can differ there: the layout, dragging with a mouse and writing with a keyboard.

### Lint

```sh
# Fixes what it can
pnpm lint
# Only reports, as in CI. Warnings fail too
pnpm lint:check
```

### Components

```sh
# Writes every component and where it's used to COMPONENTS.md (not committed)
pnpm components
# Prints only the ones added since main
pnpm components --new
```

### Git hooks

`pnpm install` turns on the hooks in `.githooks/`:

- **Before a commit:** lints the staged files.
- **Before a push:** runs lint, the type check and the unit tests.

An error or a warning from lint blocks both. To skip the hooks once, add `--no-verify`.

## Project layout

A pnpm workspace with three packages. Run the scripts below from the repo root.

- `frontend/`: the Vue SPA (Vite, Nuxt UI, vue-router, Vitest, Playwright).
- `backend/`: the Cloudflare Worker API (`src/`), Drizzle schema (`src/db/schema.ts`), migrations (`drizzle/`) and `wrangler.jsonc`.
- `contracts/`: the API contract, as Valibot schemas and types for each endpoint's requests and responses. Both other packages import it ([ADR 0008](docs/adr/0008-shared-valibot-contracts.md)).

The custom ESLint rules sit outside the packages, in `eslint-rules/`.

The SPA and the API ship as one Cloudflare Worker. Requests to `/api/*` go to the Worker; all other paths are served as static assets with SPA fallback. `frontend/vite.config.ts` points `@cloudflare/vite-plugin` at `backend/wrangler.jsonc`, so `pnpm dev` runs both. To run only the Worker, use `pnpm dev:backend` (`wrangler dev` on port 8787). It serves the last frontend build from `frontend/dist/client` and won't start without one, so run `pnpm build` first. Both modes share the local D1 database in `backend/.wrangler/state/`. The end-to-end tests start their own server, on a port that differs per checkout, with their own database in `backend/.wrangler/e2e-state/`, so they leave yours alone and can run beside `pnpm dev`.

After changing `backend/wrangler.jsonc`, run `pnpm cf-typegen` to regenerate `backend/worker-configuration.d.ts`.

### Local database

```sh
pnpm db:generate        # after schema changes: writes a migration to backend/drizzle/
pnpm db:migrate:local   # applies pending migrations to the local database
pnpm db:seed:local      # replaces everything in the local database with sample Games
pnpm db:reset:local     # empties the local database
```

drizzle-kit writes each migration to its own folder (`backend/drizzle/<name>/migration.sql`), but `wrangler d1 migrations apply` only reads flat `.sql` files. The migrate scripts first run the backend's `db:flatten` script, which copies them into `backend/migrations/` (generated, not committed). Wrangler applies them and records which migrations have run.

### Remote database and deploy

```sh
cd backend
pnpm wrangler login
pnpm wrangler d1 create board-game-tracker   # put the printed database_id in wrangler.jsonc
cd ..
pnpm db:migrate:remote
pnpm deploy
```

`pnpm db:studio` browses the remote database with Drizzle Studio. It needs `backend/.env` (copy `backend/.env.example`) with your account id, database id and a D1 API token.

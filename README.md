# board-game-tracker

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
pnpm install
```

### Compile and Hot-Reload for Development

```sh
pnpm dev
```

### Type-Check, Compile and Minify for Production

```sh
pnpm build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
pnpm test:unit
```

### Run End-to-End Tests with [Playwright](https://playwright.dev)

```sh
# Install browsers for the first run
pnpm --filter frontend exec playwright install

# When testing on CI, must build the project first
pnpm build

# Runs the end-to-end tests
pnpm test:e2e
# Runs the tests only on Chromium
pnpm test:e2e --project=chromium
# Runs the tests of a specific file
pnpm test:e2e tests/example.spec.ts
# Runs the tests in debug mode
pnpm test:e2e --debug
```

### Lint with [ESLint](https://eslint.org/)

```sh
# Fixes what it can
pnpm lint
# Only reports, as in CI
pnpm lint:check
```

## Project layout

A pnpm workspace with two packages. Run the scripts below from the repo root; they forward to the right package.

- `frontend/`: the Vue SPA (Vite, Nuxt UI, vue-router, Vitest, Playwright).
- `backend/`: the Cloudflare Worker API (`src/`), Drizzle schema (`src/db/schema.ts`), migrations (`drizzle/`) and `wrangler.jsonc`.

The SPA and the API ship as one Cloudflare Worker. Requests to `/api/*` go to the Worker; all other paths are served as static assets with SPA fallback. `frontend/vite.config.ts` points `@cloudflare/vite-plugin` at `backend/wrangler.jsonc`, so `pnpm dev` runs both. To run only the Worker, use `pnpm dev:backend` (`wrangler dev` on port 8787). It serves the last frontend build from `frontend/dist/client`, so run `pnpm build` first if you want the SPA there too. Both modes share the local D1 database in `backend/.wrangler/state/`. The end-to-end tests start their own server on port 5273, with their own database in `backend/.wrangler/e2e-state/`, so they leave yours alone and can run beside `pnpm dev`.

After changing `backend/wrangler.jsonc`, run `pnpm cf-typegen` to regenerate `backend/worker-configuration.d.ts`.

### Local database

```sh
pnpm db:generate        # after schema changes: writes a migration to backend/drizzle/
pnpm db:migrate:local   # applies pending migrations to the local database
```

drizzle-kit writes each migration to its own folder (`backend/drizzle/<name>/migration.sql`), but `wrangler d1 migrations apply` only reads flat `.sql` files. The migrate scripts first run `pnpm db:flatten`, which copies them into `backend/migrations/` (generated, not committed). Wrangler applies them and records which migrations have run.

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

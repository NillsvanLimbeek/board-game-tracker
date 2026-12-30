# Backend on Cloudflare Workers with D1, Drizzle and Hono

Games, Expansions, Condensed rules and House rules need to be stored somewhere other than one browser, so the app has a backend. It is a Hono API on Cloudflare Workers, storing data in D1 (SQLite) through Drizzle. The Vue SPA and the API are deployed together as a single Worker: `/api/*` is handled by the Worker and every other path is served as static assets with SPA fallback. The repo is a pnpm workspace with `frontend/` and `backend/` packages. `backend/` owns `wrangler.jsonc`, and the frontend's Vite build points `@cloudflare/vite-plugin` at it. The frontend stays a client-rendered Vue SPA: the backend is a separate JSON API, not a reason to adopt Nuxt or SSR.

## Considered Options

- **No server, everything on the device.** This was the original setup. We dropped it because the library and its rules need to live somewhere durable and central, not only in one browser's storage.
- **Nuxt with server routes.** Rejected: a metaframework and SSR add weight without benefit when the UI is a client-rendered SPA and the server only serves an API. Nuxt UI remains a component library only.
- **Separate deployments for the SPA and the API.** Rejected in favour of one Worker: same origin (no CORS), one deploy, and one local dev server running both.

## Consequences

- Drizzle generates migrations, but Wrangler applies them (`wrangler d1 migrations apply`). Drizzle 1.0 writes each migration to its own folder, which Wrangler does not detect, so a script copies them into a flat, uncommitted `backend/migrations/` before every apply. We first applied migrations with `drizzle-kit migrate` instead, and dropped it: locally it depended on the path of Wrangler's internal SQLite file, and remotely it needed a D1 API token.
- The scripts and e2e tests that reset the local database do depend on that path: they write to the SQLite file directly, because starting Wrangler before every test took most of a second each. Only disposable local data relies on it, and a reset fails with a clear message if a Wrangler update moves the file.
- `@cloudflare/vite-plugin` is pinned to v1, because v2 no longer reads `wrangler.jsonc` and requires `cloudflare.config.ts`.
- The server is the source of truth and devices keep a read-only offline cache (ADR 0005). Rulebook PDFs are stored in R2, not D1 (ADR 0006).
- The app is single-user: one better-auth account with sign-up closed, and no ownership in the domain (ADR 0007).

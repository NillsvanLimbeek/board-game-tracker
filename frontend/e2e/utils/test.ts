import { execFileSync } from 'node:child_process'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { test as base } from '@playwright/test'
import { E2E_STATE_DIR } from './local-state'

const BACKEND_DIR = fileURLToPath(new URL('../../../backend', import.meta.url))

/** Runs backend/scripts/reset-local-db.ts: empties the tests' own local D1 and adds a Game per name. */
function runResetScript(names: string[]): void {
  execFileSync('node', ['scripts/reset-local-db.ts', ...names], {
    cwd: BACKEND_DIR,
    stdio: ['ignore', 'ignore', 'inherit'],
    env: { ...process.env, LOCAL_STATE_DIR: E2E_STATE_DIR },
  })
}

/**
 * Playwright's `test`, starting every test from an empty local database. Tests that
 * need Games in the Library name them with `test.use({ library: ['Cascadia'] })`.
 */
export const test = base.extend<{ library: string[], freshDb: void }>({
  library: [
    [],
    { option: true },
  ],
  freshDb: [
    async ({ library }, use) => {
      runResetScript(library)
      await use()
    },
    { auto: true },
  ],
})

export { expect } from '@playwright/test'

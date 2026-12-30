import type { DatabaseSync } from 'node:sqlite'
import { test as base } from '@playwright/test'
import { openLocalDb, resetOpenDb } from '../../../backend/scripts/lib/local-db.ts'
import { E2E_STATE_DIR } from './local-state'

/** Tests that need Games in the Library name them with `test.use({ library: ['Cascadia'] })`. */
export const test = base.extend<{ library: string[], freshDb: void }, { db: DatabaseSync }>({
  library: [
    [],
    { option: true },
  ],
  db: [
    // eslint-disable-next-line no-empty-pattern -- Playwright requires a destructured first argument.
    async ({}, use) => {
      const db = openLocalDb(E2E_STATE_DIR)
      await use(db)
      db.close()
    },
    { scope: 'worker' },
  ],
  freshDb: [
    async ({ db, library }, use) => {
      resetOpenDb(db, library.map(name => ({ name })))
      await use()
    },
    { auto: true },
  ],
})

export { expect } from '@playwright/test'

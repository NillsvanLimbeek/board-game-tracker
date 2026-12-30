import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { DatabaseSync } from 'node:sqlite'
import { parseArgs } from 'node:util'
import { createBuilder, preview } from 'vite'
import { E2E_STATE_DIR } from '../e2e/utils/local-state.ts'
import { SERVER_READY_MESSAGE } from '../e2e/utils/server-ready.ts'

const STATE_PATH = join(import.meta.dirname, '../../backend', E2E_STATE_DIR)
const LOCK_FILE = join(STATE_PATH, 'run-lock.sqlite')
// Two runs that reach for the lock at the same moment can both find it busy, unless they retry.
const LOCK_TIMEOUT_MS = 1000
const SQLITE_BUSY = 5

/** The system drops the lock when this process dies, so a killed run can't leave it behind. */
function lockCheckout(): void {
  mkdirSync(STATE_PATH, { recursive: true })
  const lock = new DatabaseSync(LOCK_FILE, { timeout: LOCK_TIMEOUT_MS })
  try {
    lock.exec('BEGIN EXCLUSIVE')
  }
  catch (error) {
    if (error instanceof Error && 'errcode' in error && error.errcode === SQLITE_BUSY) {
      console.error('Another e2e run is going on in this checkout. Wait for it to end, or use another git worktree.')
      process.exit(1)
    }
    throw error
  }
  // Without a reference, the garbage collector would close the lock during the run.
  process.on('exit', () => lock.close())
}

// Playwright holds the other end of stdin, also when it is killed and can't stop this server.
process.stdin.on('close', () => process.exit()).resume()

const { values: options } = parseArgs({
  options: {
    port: { type: 'string' },
  },
})

lockCheckout()

// In this process, so that a build never outlives the lock.
const builder = await createBuilder()
await builder.buildApp()
await preview({
  preview: {
    port: Number(options.port),
    strictPort: true,
  },
})
console.log(SERVER_READY_MESSAGE)

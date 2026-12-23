import { execFileSync } from 'node:child_process'
import { E2E_STATE_DIR } from './utils/local-state'

/** Makes sure the tests' own local D1 has the current schema before tests reset and seed it. */
export default function globalSetup(): void {
  execFileSync('pnpm', [
    '--filter',
    'backend',
    'db:migrate:local',
    '--persist-to',
    E2E_STATE_DIR,
  ], { stdio: 'inherit' })
}

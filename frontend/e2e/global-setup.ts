import { execFileSync } from 'node:child_process'

/** Makes sure local D1 has the current schema before tests reset and seed it. */
export default function globalSetup(): void {
  execFileSync('pnpm', ['--filter', 'backend', 'db:migrate:local'], { stdio: 'inherit' })
}

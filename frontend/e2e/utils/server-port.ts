import { createHash } from 'node:crypto'

// Above the ports of the dev servers, below those the system hands out itself.
const FIRST_PORT = 20_000
const PORT_COUNT = 10_000

/**
 * Runs in two worktrees each get their own port. A second run in one checkout would get the
 * port of the first, but the lock in scripts/serve-e2e-build.ts refuses it before it builds.
 */
export function serverPort(checkout: string): number {
  const hash = createHash('sha256').update(checkout).digest()
  return FIRST_PORT + hash.readUInt32BE() % PORT_COUNT
}

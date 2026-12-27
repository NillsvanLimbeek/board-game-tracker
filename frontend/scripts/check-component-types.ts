import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

const FRONTEND_DIR = join(import.meta.dirname, '..')
const TYPES_FILE = 'components.d.ts'

const types = readFileSync(join(FRONTEND_DIR, TYPES_FILE), 'utf8')
const deleted = [
  ...types.matchAll(/import\('(\.\/src\/[^']+)'\)/g),
]
  .map(([, path = '']) => path)
  .filter(path => !existsSync(join(FRONTEND_DIR, path)))

if (deleted.length > 0) {
  console.error(`${TYPES_FILE} lists components that no longer exist:`)
  deleted.forEach(path => console.error(`  ${path}`))
  console.error('Run `pnpm --filter frontend build-only` to regenerate it.')
  process.exitCode = 1
}

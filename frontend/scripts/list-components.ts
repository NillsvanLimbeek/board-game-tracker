import { execFileSync } from 'node:child_process'
import { globSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { parseArgs } from 'node:util'

interface ListedComponent {
  name: string
  path: string
  usedIn: string[]
}

const FRONTEND_DIR = join(import.meta.dirname, '..')
const COMPONENTS_DIR = 'src/components'

const { values: options } = parseArgs({
  options: {
    new: { type: 'boolean', default: false },
  },
})

function git(...args: string[]): string {
  return execFileSync('git', args, { cwd: FRONTEND_DIR, encoding: 'utf8' }).trim()
}

function componentNames(paths: string[]): string[] {
  return paths
    .filter(path => path.endsWith('.vue'))
    .map(path => basename(path, '.vue'))
}

function kebabCase(name: string): string {
  return name.replace(/\B[A-Z]/g, letter => `-${letter}`).toLowerCase()
}

function uses(source: string, name: string): boolean {
  const asTag = new RegExp(`<(?:${name}|${kebabCase(name)})(?=[\\s/>])`)
  const asImport = new RegExp(`/${name}\\.vue['"]`)
  return asTag.test(source) || asImport.test(source)
}

function listComponents(): ListedComponent[] {
  const sources = globSync('src/**/*.{vue,ts}', { cwd: FRONTEND_DIR })
    .filter(path => !path.endsWith('.spec.ts') && !path.startsWith('src/lib/test-utils/'))
    .sort()
    .map(path => ({
      path,
      source: readFileSync(join(FRONTEND_DIR, path), 'utf8'),
    }))

  return sources
    .filter(({ path }) => path.startsWith(`${COMPONENTS_DIR}/`) && path.endsWith('.vue'))
    .map(({ path }) => {
      const name = basename(path, '.vue')
      return {
        name,
        path: `frontend/${path}`,
        usedIn: sources
          .filter(other => other.path !== path && uses(other.source, name))
          .map(other => other.path.startsWith(`${COMPONENTS_DIR}/`)
            ? basename(other.path, '.vue')
            : other.path.replace('src/', '')),
      }
    })
}

function namesOnMain(): Set<string> {
  // Where this branch left main, so what main gained or lost since then doesn't count.
  const base = git('merge-base', 'origin/main', 'HEAD')
  return new Set(componentNames(git('ls-tree', '-r', '--name-only', base, COMPONENTS_DIR).split('\n')))
}

function print({ name, path, usedIn }: ListedComponent): void {
  console.log(`${name} (${path})\n  used in ${usedIn.length}: ${usedIn.join(', ') || '-'}`)
}

const components = listComponents()
const singleUse = components.filter(({ usedIn }) => usedIn.length === 1).length
const totals = `${components.length} components, ${singleUse} used in one place`

if (options.new) {
  const before = namesOnMain()
  const added = components.filter(({ name }) => !before.has(name))
  added.forEach(print)
  console.log(`${added.length} new since main (${before.size} before). Now ${totals}.`)
}
else {
  components
    .toSorted((a, b) => a.usedIn.length - b.usedIn.length)
    .forEach(print)
  console.log(`${totals}.`)
}

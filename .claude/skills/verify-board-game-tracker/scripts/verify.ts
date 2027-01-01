#!/usr/bin/env node
// Launches, checks, drives and cleans up one verification instance of the app per checkout.
// See ../SKILL.md for how to use it.
import type { Recording } from './style-recording.ts'
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, globSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { join, relative } from 'node:path'
import process from 'node:process'
import { DatabaseSync } from 'node:sqlite'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { addAwkwardGames } from './awkward-library.ts'
import { compareStyles, failedScreens } from './style-differences.ts'
import { recordStyles } from './style-recording.ts'

interface Run {
  pid: number
  startedAt: string
  port: number
  url: string
  session: string
  evidenceDir: string
}

const ROOT = fileURLToPath(new URL('../../../..', import.meta.url))
const BACKEND_DIR = join(ROOT, 'backend')
const FRONTEND_DIR = join(ROOT, 'frontend')
// Relative to backend/, like the e2e tests' state (frontend/e2e/utils/local-state.ts).
const STATE_DIR = '.wrangler/verify-state'
const STATE_PATH = join(BACKEND_DIR, STATE_DIR)
const RUN_FILE = join(STATE_PATH, 'run.json')
const EVIDENCE_ROOT = join(ROOT, 'test-results/verify')
// Beside the runs, since `cleanup` and a new `launch` may come between `before` and `after`.
const STYLES_DIR = join(EVIDENCE_ROOT, 'styles')
const PLAYWRIGHT_CLI = join(FRONTEND_DIR, 'node_modules/@playwright/test/cli.js')
const FIRST_PORT = 5373
const LAST_PORT = 5399
const READY_TIMEOUT_MS = 60_000
const AWKWARD_OPTION = '--awkward'
const MAX_PRINTED_PER_SCREEN = 10
const env = {
  ...process.env,
  LOCAL_STATE_DIR: STATE_DIR,
  WRANGLER_SEND_METRICS: 'false',
  WRANGLER_HIDE_BANNER: 'true',
}

function fail(message: string): never {
  console.error(`FAIL ${message}`)
  process.exit(1)
}

function readRun(): Run | undefined {
  if (existsSync(RUN_FILE))
    return JSON.parse(readFileSync(RUN_FILE, 'utf8'))

  return undefined
}

function requireRun(): Run {
  return readRun() ?? fail('no instance in this checkout: run `launch` first')
}

function ps(pid: number, field: string): string {
  return spawnSync('ps', [
    '-o',
    `${field}=`,
    '-p',
    String(pid),
  ], { encoding: 'utf8' }).stdout.trim()
}

/** A later process can have the same pid. */
function isOurs(run: Run): boolean {
  return run.startedAt !== '' && ps(run.pid, 'lstart') === run.startedAt
}

function listeners(port: number): number[] {
  return spawnSync('lsof', [
    '-nP',
    `-iTCP:${port}`,
    '-sTCP:LISTEN',
    '-t',
  ], { encoding: 'utf8' })
    .stdout
    .split('\n')
    .filter(Boolean)
    .map(Number)
}

function canListen(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer()
    server.once('error', () => resolve(false))
    server.listen(port, 'localhost', () => server.close(() => resolve(true)))
  })
}

async function freePort(): Promise<number> {
  for (let port = FIRST_PORT; port <= LAST_PORT; port++) {
    if (listeners(port).length === 0 && await canListen(port))
      return port
  }
  return fail(`no free port from ${FIRST_PORT} to ${LAST_PORT}`)
}

async function fetchGames(run: Run): Promise<unknown[] | undefined> {
  try {
    const response = await fetch(`${run.url}/api/games`, {
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok)
      return undefined

    const body: unknown = await response.json()
    if (Array.isArray(body))
      return body

    return undefined
  }
  catch {
    return undefined
  }
}

async function servesApp(run: Run): Promise<boolean> {
  try {
    const response = await fetch(run.url, {
      signal: AbortSignal.timeout(5000),
    })
    return response.ok && (await response.text()).includes('/src/main.ts')
  }
  catch {
    return false
  }
}

function query(sql: string): unknown[] {
  const files = globSync('v3/d1/miniflare-D1DatabaseObject/*.sqlite', { cwd: STATE_PATH })
    .filter(file => !file.endsWith('metadata.sqlite'))
  if (files.length !== 1)
    fail(`expected one database in ${STATE_PATH}, found ${files.length}`)
  const db = new DatabaseSync(join(STATE_PATH, files[0]!), { readOnly: true })
  try {
    return db.prepare(sql).all()
  }
  finally {
    db.close()
  }
}

function isAwkward(args: string[]): boolean {
  if (args.includes(AWKWARD_OPTION) && args.length > 1)
    fail(`${AWKWARD_OPTION} is a Library of its own: leave out ${args.filter(arg => arg !== AWKWARD_OPTION).join(' ')}`)
  return args.includes(AWKWARD_OPTION)
}

/** Needs the server, unlike `seed`. */
async function seedAwkward(url: string): Promise<void> {
  seed(['--empty'])
  const count = await addAwkwardGames(url)
  console.log(`Added the ${count} awkward Games through the API`)
}

function seed(names: string[]): void {
  const empty = names.length === 1 && names[0] === '--empty'
  // Not `pnpm db:seed:local`: that also migrates the database of `pnpm dev`.
  let script: string[]
  if (empty)
    script = ['scripts/reset-local-db.ts']
  else if (names.length > 0)
    script = ['scripts/reset-local-db.ts', ...names]
  else
    script = ['scripts/seed-local-db.ts']
  execFileSync('node', script, { cwd: BACKEND_DIR, env, stdio: 'inherit' })
}

function log(run: Run, text: string): void {
  appendFileSync(join(run.evidenceDir, 'commands.log'), `${text}\n`)
}

function pw(run: Run, given: string[]): number {
  // Lets `goto /search` do without the port, which differs between runs.
  const args = given.map((arg, index) => {
    if (given[index - 1] === 'goto' && arg.startsWith('/'))
      return `${run.url}${arg}`

    return arg
  })
  const result = spawnSync('node', [
    PLAYWRIGHT_CLI,
    'cli',
    `-s=${run.session}`,
    ...args,
  ], {
    cwd: run.evidenceDir,
    encoding: 'utf8',
  })
  const output = `${result.stdout}${result.stderr}`
  process.stdout.write(output)
  log(run, `$ pw ${args.map(arg => JSON.stringify(arg)).join(' ')}\n${output}[exit ${result.status}]\n`)
  return result.status ?? 1
}

async function stop(run: Run): Promise<void> {
  if (!isOurs(run))
    return
  // launch made it the leader of its own process group, which holds workerd too.
  process.kill(-run.pid, 'SIGTERM')
  for (let waited = 0; waited < 5000 && isOurs(run); waited += 100)
    await sleep(100)
  if (isOurs(run))
    process.kill(-run.pid, 'SIGKILL')
}

async function cleanup(): Promise<void> {
  const run = readRun()
  if (run) {
    pw(run, ['close'])
    await stop(run)
    const left = listeners(run.port)
    if (left.length > 0)
      fail(`port ${run.port} is still held by pid ${left.join(', ')}; state kept in ${STATE_PATH}`)
  }
  rmSync(STATE_PATH, { recursive: true, force: true })
  if (run)
    console.log(`Cleaned up. Evidence kept in ${relative(ROOT, run.evidenceDir)}/: ${readdirSync(run.evidenceDir).join(', ')}`)
  else
    console.log('Nothing was running')
}

async function launch(args: string[]): Promise<void> {
  const awkward = isAwkward(args)
  if (readRun())
    fail('this checkout already has an instance: run `doctor` to use it, or `cleanup` first')

  rmSync(STATE_PATH, { recursive: true, force: true })
  mkdirSync(STATE_PATH, { recursive: true })
  const runId = new Date().toISOString().replace(/\W/g, '-').slice(0, 19)
  const evidenceDir = join(EVIDENCE_ROOT, runId)
  mkdirSync(evidenceDir, { recursive: true })

  const migrating = spawnSync('pnpm', [
    '--filter',
    'backend',
    'db:migrate:local',
    '--persist-to',
    STATE_DIR,
  ], { cwd: ROOT, env, encoding: 'utf8' })
  if (migrating.status !== 0)
    fail(`the migrations didn't apply. Installed? \`pnpm install\`\n${migrating.stdout}${migrating.stderr}`)
  if (!awkward)
    seed(args)

  const port = await freePort()
  const output = openSync(join(evidenceDir, 'server.log'), 'a')
  const server = spawn('node', [
    'node_modules/vite/bin/vite.js',
    '--port',
    String(port),
    '--strictPort',
  ], {
    cwd: FRONTEND_DIR,
    env,
    detached: true,
    stdio: ['ignore', output, output],
  })
  server.unref()
  if (server.pid === undefined)
    fail('could not start Vite')
  const run: Run = {
    pid: server.pid,
    startedAt: ps(server.pid, 'lstart'),
    port,
    url: `http://localhost:${port}`,
    session: `verify-bgt-${port}`,
    evidenceDir,
  }
  writeFileSync(RUN_FILE, JSON.stringify(run, null, 2))

  const deadline = Date.now() + READY_TIMEOUT_MS
  while (!(await servesApp(run) && await fetchGames(run))) {
    if (!isOurs(run) || Date.now() > deadline) {
      await cleanup()
      fail(`the server didn't get ready, see ${join(evidenceDir, 'server.log')}`)
    }
    await sleep(250)
  }

  if (awkward) {
    try {
      await seedAwkward(run.url)
    }
    catch (error) {
      await cleanup()
      fail(String(error))
    }
  }

  // The same device as the phone-chromium project in playwright.config.ts.
  if (pw(run, [
    'open',
    run.url,
    '--browser=chromium',
    '--device=Pixel 7',
  ]) !== 0) {
    await cleanup()
    fail('the browser didn\'t open. Installed? `pnpm --filter frontend exec playwright install chromium`')
  }
  console.log(`READY ${run.url}, evidence in ${relative(ROOT, evidenceDir)}/`)
}

function servedCode(): string {
  const head = execFileSync('git', ['log', '-1', '--format=%h %s'], { cwd: ROOT, encoding: 'utf8' }).trim()
  const changed = execFileSync('git', ['status', '--short'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean).length
  return `${head}, ${changed} uncommitted path(s)`
}

/** Only reads. Exits with 1 when the instance isn't worth driving. */
async function doctor(): Promise<void> {
  const run = requireRun()
  const holders = listeners(run.port)
  const applied = query('SELECT name FROM d1_migrations').length
  const migrations = globSync('drizzle/*/migration.sql', { cwd: BACKEND_DIR }).length
  const games = await fetchGames(run)
  const sessions = spawnSync('node', [PLAYWRIGHT_CLI, 'cli', 'list'], { cwd: run.evidenceDir, encoding: 'utf8' }).stdout
  const checks: [string, boolean][] = [
    [
      `server process ${run.pid} is the one launch started`,
      isOurs(run),
    ],
    [`port ${run.port} is held by that process only`, holders.length > 0 && holders.every(pid => ps(pid, 'pgid') === String(run.pid))],
    [`${run.url} serves this app`, await servesApp(run)],
    [`GET /api/games answers (${games?.length ?? 'no'} Games)`, games !== undefined],
    [`the database has all migrations (${applied} of ${migrations})`, applied === migrations],
    [
      `browser session ${run.session} is open`,
      sessions.includes(run.session),
    ],
  ]
  for (const [description, ok] of checks) {
    if (ok)
      console.log(`ok   ${description}`)
    else
      console.log(`FAIL ${description}`)
  }
  console.log(`info serves the working tree of ${ROOT}: ${servedCode()}`)
  if (checks.some(([, ok]) => !ok))
    process.exit(1)
}

async function proof(name: string | undefined): Promise<void> {
  if (!name || !/^[\w-]+$/.test(name))
    fail('usage: proof <name>, with letters, digits and dashes')
  const run = requireRun()
  const screenshot = pw(run, ['screenshot', `--filename=${name}.png`])
  const snapshot = pw(run, ['snapshot', `--filename=${name}.aria.yml`])
  const games = await fetchGames(run)
  writeFileSync(join(run.evidenceDir, `${name}.api.json`), JSON.stringify(games, null, 2))
  if (screenshot !== 0 || snapshot !== 0 || !games)
    fail(`the proof ${name} is incomplete`)
  console.log(`PROOF ${relative(ROOT, run.evidenceDir)}/${name}.{png,aria.yml,api.json}`)
}

function readRecording(when: string): Recording | undefined {
  const file = join(STYLES_DIR, `${when}.json`)
  if (existsSync(file))
    return JSON.parse(readFileSync(file, 'utf8'))

  return undefined
}

function printDifferences(before: Recording, after: Recording): number {
  const differences = compareStyles(before, after)
  const report = differences.map(({ screen, descriptions }) => [screen, ...descriptions].join('\n')).join('\n\n')
  const reportFile = join(STYLES_DIR, 'differences.txt')
  writeFileSync(reportFile, `${report}\n`)

  const printed = new Set<string>()
  for (const { screen, descriptions } of differences) {
    const unseen = descriptions.filter(description => !printed.has(description))
    const shown = unseen.slice(0, MAX_PRINTED_PER_SCREEN)
    shown.forEach(description => printed.add(description))
    console.log([`DIFF ${screen}`, ...shown].join('\n'))
    if (unseen.length < descriptions.length)
      console.log(`  ${descriptions.length - unseen.length} more, the same as on a screen above`)
    if (shown.length < unseen.length)
      console.log(`  ${unseen.length - shown.length} more, only in the report`)
  }
  if (differences.length > 0)
    console.log(`Full report in ${relative(ROOT, reportFile)}`)
  return differences.length
}

async function styles(when: string | undefined): Promise<void> {
  if (when !== 'before' && when !== 'after')
    fail('usage: styles before | styles after')
  const before = readRecording('before')
  if (when === 'after' && !before)
    fail('there is no recording to compare with: run `styles before` on the old code first')
  const run = requireRun()
  if (!await servesApp(run))
    fail(`${run.url} doesn't serve this app: run \`doctor\``)

  log(run, `$ styles ${when}\n`)
  await seedAwkward(run.url)
  const recording = await recordStyles(run.url, servedCode(), join(STYLES_DIR, when))
  writeFileSync(join(STYLES_DIR, `${when}.json`), JSON.stringify(recording))
  const count = Object.keys(recording.screens).length
  console.log(`Recorded ${count} screens of ${recording.code}, screenshots in ${relative(ROOT, join(STYLES_DIR, when))}/`)

  const recordings: Record<string, Recording> = { [when]: recording }
  let differing = 0
  if (when === 'after' && before) {
    console.log(`Compared with ${before.code}, recorded ${before.recordedAt}`)
    recordings.before = before
    differing = printDifferences(before, recording)
  }
  const failed = failedScreens(recordings)
  for (const { screen, reasons } of failed) {
    console.log([
      `FAIL ${screen}`,
      ...reasons.map(reason => `  ${reason}`),
    ].join('\n'))
  }
  if (when === 'after')
    console.log(`${differing} screen(s) differ, ${failed.length} failed`)
  if (differing > 0 || failed.length > 0)
    process.exitCode = 1
}

const [command, ...args] = process.argv.slice(2)

switch (command) {
  case 'launch':
    await launch(args)
    break
  case 'doctor':
    await doctor()
    break
  case 'seed':
    log(requireRun(), `$ seed ${args.map(arg => JSON.stringify(arg)).join(' ')}\n`)
    if (isAwkward(args))
      await seedAwkward(requireRun().url)
    else
      seed(args)
    break
  case 'pw':
    process.exitCode = pw(requireRun(), args)
    break
  case 'db': {
    const rows = JSON.stringify(query(args[0] ?? fail('usage: db "<select>"')), null, 2)
    log(requireRun(), `$ db ${JSON.stringify(args[0])}\n${rows}\n`)
    console.log(rows)
    break
  }
  case 'proof':
    await proof(args[0])
    break
  case 'styles':
    await styles(args[0])
    break
  case 'cleanup':
    await cleanup()
    break
  default:
    fail('usage: verify.ts launch [--empty | --awkward | name…] | doctor | seed [--empty | --awkward | name…] | pw <command> [args…] | db "<select>" | proof <name> | styles before | styles after | cleanup')
}

import { join } from 'node:path'
import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'
import { E2E_STATE_DIR } from './e2e/utils/local-state'
import { serverPort } from './e2e/utils/server-port'
import { SERVER_READY_MESSAGE } from './e2e/utils/server-ready'
import { LAST_RUN_FILE, TEST_RESULTS_DIR } from './e2e/utils/test-results'

const port = serverPort(import.meta.dirname)
const API_SPECS = '**/*-api.spec.ts'

// Playwright empties its output folder before the server can refuse a second run, so each run
// has its own. The workers load this config too, and inherit the name through the environment.
process.env.E2E_RUN_FOLDER ??= `run-${process.pid}`
const runFolder = process.env.E2E_RUN_FOLDER
// Outside the run's folder, where --last-failed finds it in the next run.
process.env.PLAYWRIGHT_LAST_RUN_OUTPUT_FILE ??= join(import.meta.dirname, TEST_RESULTS_DIR, LAST_RUN_FILE)

export default defineConfig({
  testDir: './e2e',
  outputDir: join(TEST_RESULTS_DIR, runFolder),
  timeout: 30 * 1000,
  expect: {
    timeout: 5000,
  },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  /*
   * One test at a time: every test starts by emptying the local D1 database that the
   * tests' server uses (see e2e/utils/test.ts), so parallel tests would wipe each other's data.
   */
  workers: 1,
  globalSetup: './e2e/global-setup.ts',
  reporter: 'html',
  use: {
    actionTimeout: 0,
    baseURL: `http://localhost:${port}`,

    trace: 'on-first-retry',
  },

  /*
   * The app is designed for a phone, with a centred phone-width column on wider
   * screens, so tests run on the phones only. Tag a test @also-desktop to run it on
   * desktop as well, or @desktop to run it only there. Tests that never open a page
   * go in a *-api.spec.ts file, which runs once.
   * CI runs each project as its own job: list new ones in .github/workflows/ci.yml too.
   */
  projects: [
    {
      name: 'api',
      testMatch: API_SPECS,
    },
    {
      name: 'phone-chromium',
      use: {
        ...devices['Pixel 7'],
      },
      testIgnore: API_SPECS,
      grepInvert: /@desktop/,
    },
    {
      name: 'phone-webkit',
      use: {
        ...devices['iPhone 15'],
      },
      testIgnore: API_SPECS,
      grepInvert: /@desktop/,
    },
    {
      name: 'desktop-firefox',
      use: {
        ...devices['Desktop Firefox'],
      },
      testIgnore: API_SPECS,
      grep: /@desktop|@also-desktop/,
    },
  ],

  webServer: {
    // Tests a build, so the app's source can change during a run.
    command: `node scripts/serve-e2e-build.ts --port ${port} --run-folder ${runFolder}`,
    // With `port`, a second run could take the first run's server for its own.
    wait: {
      stdout: new RegExp(SERVER_READY_MESSAGE),
    },
    env: { LOCAL_STATE_DIR: E2E_STATE_DIR },
  },
})

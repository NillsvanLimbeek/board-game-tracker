import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'
import { E2E_STATE_DIR } from './e2e/utils/local-state'

// Not Vite's default 5173, so the tests can run beside `pnpm dev`.
const PORT = process.env.CI ? 4173 : 5273

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// require('dotenv').config();

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './e2e',
  /* Maximum time one test can run for. */
  timeout: 30 * 1000,
  expect: {
    /**
     * Maximum time expect() should wait for the condition to be met.
     * For example in `await expect(locator).toHaveText();`
     */
    timeout: 5000,
  },
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /*
   * One test at a time: every test starts by emptying the local D1 database that the
   * tests' server uses (see e2e/utils/test.ts), so parallel tests would wipe each other's data.
   */
  workers: 1,
  /* Applies migrations to local D1 once, before any test resets it. */
  globalSetup: './e2e/global-setup.ts',
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Maximum time each action such as `click()` can take. Defaults to 0 (no limit). */
    actionTimeout: 0,
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: `http://localhost:${PORT}`,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /*
   * The app is designed for a phone, with a centred phone-width column on wider
   * screens. Test both. Tag a test @phone or @desktop to run it on only one.
   * CI runs each project as its own job: list new ones in .github/workflows/ci.yml too.
   */
  projects: [
    {
      name: 'phone-chromium',
      use: {
        ...devices['Pixel 7'],
      },
      grepInvert: /@desktop/,
    },
    {
      name: 'phone-webkit',
      use: {
        ...devices['iPhone 15'],
      },
      grepInvert: /@desktop/,
    },
    {
      name: 'desktop-chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
      grepInvert: /@phone/,
    },
    {
      name: 'desktop-firefox',
      use: {
        ...devices['Desktop Firefox'],
      },
      grepInvert: /@phone/,
    },
  ],

  /* Folder for test artifacts such as screenshots, videos, traces, etc. */
  // outputDir: 'test-results/',

  /* Run your local dev server before starting the tests */
  webServer: {
    /**
     * Use the dev server by default for faster feedback loop.
     * Use the preview server on CI for more realistic testing.
     * Never re-use a running server: it may use the database of `pnpm dev`.
     */
    command: `${process.env.CI ? 'pnpm preview' : 'pnpm dev'} --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false,
    env: { LOCAL_STATE_DIR: E2E_STATE_DIR },
  },
})

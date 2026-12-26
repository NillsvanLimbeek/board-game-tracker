import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'
import { E2E_STATE_DIR } from './e2e/utils/local-state'

// Not Vite's default 5173, so the tests can run beside `pnpm dev`.
const PORT = process.env.CI ? 4173 : 5273

export default defineConfig({
  testDir: './e2e',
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
    baseURL: `http://localhost:${PORT}`,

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

  webServer: {
    /**
     * Never re-use a running server: it may use the database of `pnpm dev`.
     */
    command: `${process.env.CI ? 'pnpm preview' : 'pnpm dev'} --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false,
    env: { LOCAL_STATE_DIR: E2E_STATE_DIR },
  },
})

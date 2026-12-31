import type { Page } from '@playwright/test'

/** After long enough that the app fetches the Library again, and waits until it has. */
export async function returnToTab(page: Page): Promise<void> {
  await page.clock.setSystemTime(await page.evaluate(() => Date.now()) + 60_000)
  const refetched = page.waitForResponse('/api/games')
  await page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')))
  await (await refetched).finished()
}

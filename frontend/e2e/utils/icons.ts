import type { Locator, Page } from '@playwright/test'

/** Where UIcon fetches icons from when they aren't bundled: Iconify's API and its backup, api2. */
const ICONIFY_API = /^https:\/\/api2?\.iconify\.design\//

/** Cuts off the Iconify API. Returns the URLs requested from it, which grows as the page asks for icons. */
export async function blockIconifyApi(page: Page): Promise<string[]> {
  const requested: string[] = []
  await page.route(ICONIFY_API, async (route) => {
    requested.push(route.request().url())
    await route.abort()
  })
  return requested
}

/** The icon drawn inside an element. While its data is missing, it's an `<svg>` without shapes, which doesn't count. */
export function iconIn(element: Locator): Locator {
  return element.locator('svg[aria-hidden="true"]:has(*)')
}

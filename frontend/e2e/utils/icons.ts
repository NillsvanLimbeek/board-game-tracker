import type { Locator, Page } from '@playwright/test'

/** UIcon fetches icons that aren't bundled from here; api2 is its backup. */
const ICONIFY_API = /^https:\/\/api2?\.iconify\.design\//

export async function blockIconifyApi(page: Page): Promise<string[]> {
  const requested: string[] = []
  await page.route(ICONIFY_API, async (route) => {
    requested.push(route.request().url())
    await route.abort()
  })
  return requested
}

/** While an icon's data is missing, it's an `<svg>` without shapes. */
export function iconIn(element: Locator): Locator {
  return element.locator('svg[aria-hidden="true"]:has(*)')
}

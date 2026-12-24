import type { Page } from '@playwright/test'

/** Keeps requests to `url` from being answered until the returned function is called. Routes set up earlier still apply. */
export async function holdRequests(page: Page, url: string): Promise<() => void> {
  const { promise, resolve } = Promise.withResolvers<void>()
  await page.route(url, async (route) => {
    await promise
    await route.fallback()
  })
  return resolve
}

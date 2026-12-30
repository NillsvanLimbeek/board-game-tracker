import type { Page } from '@playwright/test'

export async function failRequests(page: Page, url: string): Promise<void> {
  await page.route(url, route => route.fulfill({
    status: 500,
    json: { error: 'Nope' },
  }))
}

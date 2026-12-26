import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'

export async function openAddPage(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByRole('link', { name: 'Add a game' }).click()
  await expect(page).toHaveURL('/games/new')
}

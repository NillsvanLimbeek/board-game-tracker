import type { Locator, Page } from '@playwright/test'
import { expect } from '@playwright/test'

// Mirrors max-w-md on the column in App.vue.
export const COLUMN_WIDTH = 448

export async function columnBox(page: Page): Promise<NonNullable<Awaited<ReturnType<Locator['boundingBox']>>>> {
  const box = await page.locator('[data-app-column]').boundingBox()
  expect(box).not.toBeNull()
  return box!
}

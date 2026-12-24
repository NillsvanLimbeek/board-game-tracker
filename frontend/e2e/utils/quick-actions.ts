import type { Locator, Page } from '@playwright/test'
import { expect } from '@playwright/test'
import { columnBox } from './column'

/** The quick actions sheet, open or not. */
export function quickActionsSheet(page: Page): Locator {
  return page.getByRole('dialog')
}

/** Opens the quick actions of the Game called `name`, and waits until the sheet has slid in. */
export async function openQuickActions(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name: `Quick actions for ${name}` }).click()
  await expect(quickActionsSheet(page)).toBeVisible()
  await quickActionsSheet(page).evaluate(sheet =>
    Promise.all(sheet.getAnimations().map(animation => animation.finished)))
}

/** Freezes the closing sheet at the very end of its slide, just before it's removed. */
export async function holdSheetAtEndOfSlide(page: Page): Promise<void> {
  await expect(quickActionsSheet(page)).toHaveAttribute('data-state', 'closed')
  await quickActionsSheet(page).evaluate((sheet) => {
    const [slide] = sheet.getAnimations()
    if (!slide)
      throw new Error('The sheet is not sliding')
    slide.pause()
    slide.currentTime = Number(slide.effect!.getComputedTiming().endTime) - 0.01
  })
}

/** Where the top of the sheet and of the highlighted Game above it are, and how tall the sheet is. */
export async function sheetLayout(page: Page): Promise<{ sheetTop: number, sheetHeight: number, highlightedTop: number }> {
  const sheet = (await quickActionsSheet(page).boundingBox())!
  const highlighted = (await page.getByTestId('highlighted-game').boundingBox())!
  return { sheetTop: sheet.y, sheetHeight: sheet.height, highlightedTop: highlighted.y }
}

/** Chooses "Delete game" for the Game called `name`, up to the question whether to delete it. */
export async function askToDelete(page: Page, name: string): Promise<void> {
  await openQuickActions(page, name)
  await page.getByRole('button', { name: 'Delete game' }).click()
  await expect(page.getByRole('heading', { name: `Delete ${name}?` })).toBeVisible()
}

/** Confirms the deletion asked about by {@link askToDelete}. */
export async function confirmDelete(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Delete game' }).click()
}

/** Presses the button called `name`, drags the sheet down by it and lets go. */
export async function swipeSheetDownByButton(page: Page, name: string): Promise<void> {
  const button = (await page.getByRole('button', { name }).boundingBox())!
  const x = button.x + button.width / 2
  const y = button.y + button.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + 120, { steps: 10 })
  await page.mouse.up()
}

/** Drags the sheet down by its handle and lets go. */
export async function swipeSheetDown(page: Page): Promise<void> {
  const sheet = (await quickActionsSheet(page).boundingBox())!
  const x = sheet.x + sheet.width / 2
  await page.mouse.move(x, sheet.y + 10)
  await page.mouse.down()
  await page.mouse.move(x, sheet.y + sheet.height * 0.8, { steps: 10 })
  await page.mouse.up()
}

/** Taps the dimmed dashboard above the sheet. */
export async function tapOutsideSheet(page: Page): Promise<void> {
  const column = await columnBox(page)
  await page.mouse.click(column.x + column.width / 2, 20)
}

/** Waits long enough for the sheet to have slid out, had anything closed it. */
export async function waitOutSheetSlide(page: Page): Promise<void> {
  await page.waitForTimeout(700)
}

export const WAYS_TO_CLOSE_SHEET: [string, (page: Page) => Promise<unknown>][] = [
  [
    'going back',
    page => page.goBack(),
  ],
  ['swiping down', swipeSheetDown],
  ['tapping the dimmed area', tapOutsideSheet],
  [
    'Escape',
    page => page.keyboard.press('Escape'),
  ],
]

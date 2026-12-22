import type { Page } from '@playwright/test'
import { columnBox, pageScrollTop } from './utils/column'
import { askToDelete, confirmDelete, holdSheetAtEndOfSlide, openQuickActions, quickActionsSheet, sheetLayout, swipeSheetDown, swipeSheetDownByButton, tapOutsideSheet } from './utils/quick-actions'
import { expect, test } from './utils/test'

test.describe('DELETE /api/games/:id', () => {
  test.use({
    library: ['Brass', 'Cascadia'],
  })

  test('deletes the Game with 204, leaving the others', async ({ request }) => {
    const response = await request.delete('/api/games/1')

    expect(response.status()).toBe(204)
    expect(await (await request.get('/api/games')).json()).toEqual([
      {
        id: 2,
        name: 'Cascadia',
        difficulty: null,
        tags: [],
      },
    ])
  })

  for (const id of ['99', 'cascadia']) {
    test(`answers 404 for the unknown id ${id}`, async ({ request }) => {
      const response = await request.delete(`/api/games/${id}`)

      expect(response.status()).toBe(404)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
      expect(await (await request.get('/api/games')).json()).toHaveLength(2)
    })
  }
})

test.describe('quick actions sheet', () => {
  test.use({
    library: ['Brass', 'Cascadia'],
  })

  test('leaves the Game in place when the deletion is cancelled', async ({ page, request }) => {
    await page.goto('/')

    await askToDelete(page, 'Cascadia')
    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(page.getByRole('button', { name: 'Cancel' })).toBeHidden()
    await expect(page.getByRole('button', { name: 'Delete game' })).toBeVisible()
    expect(await (await request.get('/api/games')).json()).toHaveLength(2)
  })

  test('deletes the Game once confirmed, down to an empty Library', async ({ page, request }) => {
    await page.goto('/')

    await askToDelete(page, 'Cascadia')
    await confirmDelete(page)

    await expect(quickActionsSheet(page)).toBeHidden()
    await expect(page).toHaveURL('/')
    await expect(page.getByTestId('game-name')).toHaveText(['Brass'])
    await expect(page.getByTestId('library-count')).toHaveText('1 game')
    expect(await (await request.get('/api/games')).json()).toHaveLength(1)

    await askToDelete(page, 'Brass')
    await confirmDelete(page)

    await expect(page.getByRole('link', { name: 'Add your first game' })).toBeVisible()
  })

  const waysToClose: [string, (page: Page) => Promise<unknown>][] = [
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
  for (const [description, close] of waysToClose) {
    test(`closes with ${description}, staying on the dashboard`, async ({ page }) => {
      // A page before the dashboard, so going back once too often would show.
      await page.goto('/games/new')
      await page.goto('/')

      await openQuickActions(page, 'Cascadia')
      await close(page)

      await expect(quickActionsSheet(page)).toBeHidden()
      await expect(page).toHaveURL('/')
      await expect(page.getByTestId('library-count')).toHaveText('2 games')
    })
  }

  test('slides the highlighted Game off the screen along with the sheet', async ({ page }) => {
    await page.goto('/')

    await openQuickActions(page, 'Cascadia')
    await page.keyboard.press('Escape')
    await holdSheetAtEndOfSlide(page)

    const highlighted = (await page.getByTestId('highlighted-game').boundingBox())!
    const column = await columnBox(page)
    expect(highlighted.y).toBeGreaterThanOrEqual(column.y + column.height)
  })

  test('keeps its size when asking, cancelling and failing to delete', async ({ page }) => {
    await page.goto('/')

    await openQuickActions(page, 'Cascadia')
    await page.route('/api/games/*', route => route.fulfill({
      status: 400,
      json: { error: 'Nope' },
    }))
    const before = await sheetLayout(page)

    await page.getByRole('button', { name: 'Delete game' }).click()
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible()
    expect(await sheetLayout(page)).toEqual(before)

    await confirmDelete(page)
    await expect(page.getByRole('alert')).toBeVisible()
    expect(await sheetLayout(page)).toEqual(before)

    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeHidden()
    expect(await sheetLayout(page)).toEqual(before)
  })

  test('doesn\'t delete the Game when the sheet is swiped down by the delete button', async ({ page, request }) => {
    await page.goto('/')

    await askToDelete(page, 'Cascadia')
    await swipeSheetDownByButton(page, 'Delete game')

    await expect(quickActionsSheet(page)).toBeHidden()
    await expect(page).toHaveURL('/')
    await expect(page.getByTestId('library-count')).toHaveText('2 games')
    expect(await (await request.get('/api/games')).json()).toHaveLength(2)
  })

  test('stays open while the Game is being deleted', async ({ page }) => {
    let answer = (): void => {}
    const held = new Promise<void>((resolve) => {
      answer = resolve
    })
    await page.route('/api/games/*', async (route) => {
      await held
      await route.continue()
    })
    await page.goto('/')

    await askToDelete(page, 'Cascadia')
    await confirmDelete(page)
    await expect(page.getByRole('button', { name: 'Delete game' })).toBeDisabled()

    await page.keyboard.press('Escape')
    await tapOutsideSheet(page)
    await swipeSheetDown(page)
    await page.evaluate(() => history.back())
    // Long enough for the sheet to have slid out, had any of these closed it.
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(700)
    await expect(page.getByRole('heading', { name: 'Delete Cascadia?' })).toBeVisible()

    answer()
    await expect(quickActionsSheet(page)).toBeHidden()
    await expect(page.getByTestId('game-name')).toHaveText(['Brass'])
  })
})

test.describe('with a Library longer than the screen', () => {
  test.use({
    library: Array.from({ length: 20 }, (_, index) => `Game ${String(index + 1).padStart(2, '0')}`),
  })

  test('shows the Game above the sheet without scrolling the list', async ({ page }) => {
    await page.goto('/')
    const lastRow = page.getByTestId('game-row').last()
    await lastRow.scrollIntoViewIfNeeded()
    const before = await pageScrollTop(page)
    expect(before).toBeGreaterThan(0)

    await openQuickActions(page, 'Game 20')

    const highlighted = (await page.getByTestId('highlighted-game').boundingBox())!
    const sheet = (await quickActionsSheet(page).boundingBox())!
    const column = await columnBox(page)
    expect(sheet.y + sheet.height).toBeCloseTo(column.y + column.height, 0)
    expect(highlighted.y).toBeGreaterThan(0)
    expect(highlighted.y + highlighted.height).toBeLessThan(sheet.y)
    expect(await pageScrollTop(page)).toBe(before)

    await page.goBack()
    await expect(quickActionsSheet(page)).toBeHidden()
    expect(await pageScrollTop(page)).toBe(before)
  })
})

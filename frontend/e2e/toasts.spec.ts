import { COLUMN_WIDTH, columnBox } from './utils/column'
import { createHouseRule, failHouseRuleRequests, houseRuleSwitch } from './utils/house-rules'
import { expect, test } from './utils/test'
import { settledBox, toasts } from './utils/toasts'

test.use({
  library: ['Cascadia'],
})

test.beforeEach(async ({ page, request }) => {
  await createHouseRule(request, 1, { text: 'Skip flavour text.' })
  await createHouseRule(request, 1, { text: 'No snacks.' })
  await failHouseRuleRequests(page)
})

test('stay inside the column, on a wide window too', { tag: '@also-desktop' }, async ({ page }) => {
  await page.goto('/games/1/house-rules')
  await houseRuleSwitch(page, 'No snacks.').click()

  await expect(toasts(page)).toHaveCount(1)
  const column = await columnBox(page)
  const toast = await settledBox(toasts(page))
  const margin = 20
  expect(column.width).toBeLessThanOrEqual(COLUMN_WIDTH)
  expect(toast.x).toBeCloseTo(column.x + margin, 0)
  expect(toast.width).toBeCloseTo(column.width - 2 * margin, 0)
  expect(toast.y + toast.height).toBeLessThan(column.height)
})

test('leave the bottom bar free, and close with their button', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Cascadia' }).click()
  await page.getByRole('link', { name: 'House rules' }).click()
  await houseRuleSwitch(page, 'No snacks.').click()
  await expect(toasts(page)).toHaveCount(1)
  await page.getByRole('button', { name: 'Back' }).click()
  await page.getByRole('button', { name: 'Back' }).click()

  // It sticks out above the bar.
  const searchButton = (await page.getByRole('link', { name: 'Search' }).boundingBox())!
  const toast = await settledBox(toasts(page))
  expect(toast.y + toast.height).toBeLessThan(searchButton.y)

  await toasts(page).getByRole('button', { name: 'Close' }).click()
  await expect(toasts(page)).toHaveCount(0)
})

test('are all readable, one above the other', async ({ page }) => {
  await page.goto('/games/1/house-rules')
  await houseRuleSwitch(page, 'Skip flavour text.').click()
  await houseRuleSwitch(page, 'No snacks.').click()

  await expect(toasts(page)).toHaveCount(2)
  const first = await settledBox(toasts(page).first())
  const second = await settledBox(toasts(page).last())
  expect(first.y + first.height).toBeLessThan(second.y)
})

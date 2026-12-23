import { expect, test } from './utils/test'

test.use({
  library: ['Brass', 'Cascadia'],
})

test('goes back in history when the page was opened from the dashboard', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Brass' }).click()
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page).toHaveURL('/')

  // Only there to go forward to if "Back" went back, rather than on to the dashboard.
  await page.goForward()
  await expect(page).toHaveURL('/games/1')
})

test('goes to the Library when the page was opened directly', async ({ page }) => {
  await page.goto('/games/1')
  await page.getByRole('button', { name: 'Back' }).click()

  await expect(page).toHaveURL('/')
  await expect(page.getByTestId('library-count')).toHaveText('2 games')
})

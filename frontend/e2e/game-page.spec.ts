import { expect, test } from './utils/test'

test.use({
  library: ['Brass', 'Cascadia'],
})

test('goes to the Library when the page was opened directly', async ({ page }) => {
  await page.goto('/games/1')
  await page.getByRole('button', { name: 'Back' }).click()

  await expect(page).toHaveURL('/')
  await expect(page.getByTestId('library-count')).toHaveText('2 games')
})

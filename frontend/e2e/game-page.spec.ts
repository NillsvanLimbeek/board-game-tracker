import { holdRequests } from './utils/hold-requests'
import { askToDelete, confirmDelete } from './utils/quick-actions'
import { expect, test } from './utils/test'

test.use({
  library: ['Brass', 'Cascadia'],
})

test('opens a Game from its row, and shows it on the hero card until it is deleted', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('library-count')).toHaveText('2 games')
  await expect(page.getByTestId('hero-card')).toBeHidden()

  await page.getByRole('link', { name: 'Cascadia' }).click()
  await expect(page).toHaveURL('/games/2')
  await expect(page.getByRole('heading', { name: 'Cascadia' })).toBeVisible()

  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByTestId('hero-card').getByRole('heading')).toHaveText('Cascadia')

  await page.reload()
  await page.getByRole('link', { name: 'Open game' }).click()
  await expect(page).toHaveURL('/games/2')
  await page.getByRole('button', { name: 'Back' }).click()

  await askToDelete(page, 'Cascadia')
  await confirmDelete(page)
  await expect(page.getByTestId('game-name')).toHaveText(['Brass'])
  await expect(page.getByTestId('hero-card')).toBeHidden()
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

test('holds the hero card\'s place while the Games load', async ({ page }) => {
  await page.goto('/games/1')
  await expect(page.getByRole('heading', { name: 'Brass' })).toBeVisible()
  const answer = await holdRequests(page, '/api/games')

  await page.goto('/')
  const placeholder = (await page.getByTestId('hero-card-skeleton').boundingBox())!
  answer()
  await expect(page.getByTestId('hero-card')).toBeVisible()

  const card = (await page.getByTestId('hero-card').boundingBox())!
  expect(card.width).toBe(placeholder.width)
  expect(card.height).toBeCloseTo(placeholder.height, 0)
})

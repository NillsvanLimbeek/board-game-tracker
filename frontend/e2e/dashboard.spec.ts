import { holdRequests } from './utils/hold-requests'
import { expect, test } from './utils/test'

test.describe('with Games in the Library', () => {
  test.use({
    library: [
      'Spirit Island',
      'cascadia',
      'Under Falling Skies',
      'Brass',
    ],
  })

  test('lists every Game alphabetically, ignoring case, under the count', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'library' })).toBeVisible()
    await expect(page.getByTestId('library-count')).toHaveText('4 games')
    await expect(page.getByTestId('game-name')).toHaveText([
      'Brass',
      'cascadia',
      'Spirit Island',
      'Under Falling Skies',
    ])
    await expect(page.getByRole('heading', { name: 'Your library is empty' })).toBeHidden()
  })

  test('offers adding a Game from the header, beside the title and count', async ({ page }) => {
    await page.goto('/')

    const header = page.locator('header')
    await expect(header.getByRole('link', { name: 'Add a game' })).toHaveText('Add')
    await expect(header.getByRole('heading', { name: 'library' })).toBeVisible()
    await expect(header.getByTestId('library-count')).toBeVisible()
  })

  test('puts the Games exactly where their skeleton rows were', async ({ page }) => {
    const answer = await holdRequests(page, '/api/games')
    await page.goto('/')
    const placeholder = await page.getByTestId('game-row-skeleton').first().boundingBox()
    expect(placeholder).not.toBeNull()

    answer()

    await expect(page.getByTestId('game-row')).toHaveCount(4)
    expect(await page.getByTestId('game-row').first().boundingBox()).toEqual(placeholder)
  })
})

test('invites adding a first Game when the Library is empty', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByTestId('library-count')).toHaveText('0 games')
  await expect(page.getByTestId('game-row')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Your library is empty' })).toBeVisible()
  await expect(page.getByTestId('library-empty').getByRole('link', { name: 'Add a game' })).toBeVisible()
  await expect(page.locator('header').getByRole('link', { name: 'Add a game' })).toBeHidden()
})

test('shows only the Library tab in the bottom bar when the Library is empty', async ({ page }) => {
  await page.goto('/')

  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav.getByRole('link')).toHaveText(['library'])
  await expect(nav.getByText('Campaigns')).toBeHidden()
})

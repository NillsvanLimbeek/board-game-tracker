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

    await expect(page.getByRole('heading', { name: 'Library' })).toBeVisible()
    await expect(page.getByTestId('library-count')).toHaveText('4 games')
    await expect(page.getByTestId('game-name')).toHaveText([
      'Brass',
      'cascadia',
      'Spirit Island',
      'Under Falling Skies',
    ])
    await expect(page.getByRole('button', { name: 'Add your first game' })).toBeHidden()
  })

  test('offers adding a Game from the header, beside the title and count', async ({ page }) => {
    await page.goto('/')

    const header = page.locator('header')
    await expect(header.getByRole('button', { name: 'Add a game' })).toHaveText('Add')
    await expect(header.getByRole('heading', { name: 'Library' })).toBeVisible()
    await expect(header.getByTestId('library-count')).toBeVisible()
  })
})

test('invites adding a first Game when the Library is empty', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByTestId('library-count')).toHaveText('0 games')
  await expect(page.getByTestId('game-row')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Add your first game' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Add a game' })).toBeHidden()
})

test('shows only the Library tab in the bottom bar', async ({ page }) => {
  await page.goto('/')

  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav.getByRole('link')).toHaveText(['Library'])
  await expect(nav.getByText('Campaigns')).toBeHidden()
})

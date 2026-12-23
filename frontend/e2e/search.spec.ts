import { chips, createGame } from './utils/tags'
import { expect, test } from './utils/test'

test('searches the Library, opens a Game and goes back to the results', async ({ page, request }) => {
  await createGame(request, {
    name: 'Wingspan',
    tags: ['Solo'],
  })
  await createGame(request, {
    name: 'Spirit Island',
    tags: ['Solo'],
  })
  await createGame(request, { name: 'Forbidden Island' })
  await page.goto('/')

  await page.getByRole('link', { name: 'Search' }).click()
  const field = page.getByRole('textbox', { name: 'Search games' })
  await expect(field).toBeFocused()
  await page.keyboard.type('island')
  await expect(field).toHaveValue('island')
  await expect(page.getByRole('heading', { name: 'Games · 2' })).toBeVisible()
  await chips(page).filter({ hasText: 'Solo' }).click()
  await expect(page.getByTestId('game-name')).toHaveText(['Spirit Island'])
  await expect(page).toHaveURL('/search?q=island&tag=1')

  await page.getByRole('link', { name: 'Spirit Island' }).click()
  await expect(page.getByRole('heading', { name: 'Spirit Island' })).toBeVisible()
  await page.getByRole('button', { name: 'Back' }).click()

  await expect(page).toHaveURL('/search?q=island&tag=1')
  await expect(field).toHaveValue('island')
  await expect(page.getByTestId('game-name')).toHaveText(['Spirit Island'])

  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page).toHaveURL('/')
})

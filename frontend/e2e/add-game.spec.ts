import { openAddPage } from './utils/add-game'
import { holdRequests } from './utils/hold-requests'
import { HOUSE_COLOR, pressAndReadBackground, settledBackground, YOURS_COLOR } from './utils/settled-background'
import { expect, test } from './utils/test'

test.describe('with Games in the Library', () => {
  test.use({
    library: ['Brass', 'Cascadia'],
  })

  test('adds a Game with only a name and lists it back in the Library', async ({ page }) => {
    await openAddPage(page)

    await page.getByLabel('Name').fill('Cartographers')
    await page.getByRole('button', { name: 'Add to library' }).click()

    await expect(page.getByRole('heading', { name: 'Cartographers is in your library!' })).toBeVisible()
    await expect(page.getByText('Game 3')).toBeVisible()
    await expect(page.getByTestId('game-tile')).toHaveText('C')

    await page.getByRole('button', { name: 'Back to the library' }).click()

    await expect(page).toHaveURL('/')
    await expect(page.getByTestId('library-count')).toHaveText('3 games')
    await expect(page.getByTestId('game-name')).toHaveText([
      'Brass',
      'Cartographers',
      'Cascadia',
    ])
  })

  test('adds a Game with a Difficulty written with a comma', async ({ page, request }) => {
    await openAddPage(page)

    await page.getByLabel('Name').fill('Wingspan')
    await page.getByLabel('Difficulty').fill('2,4')
    await page.getByRole('button', { name: 'Add to library' }).click()

    await expect(page.getByRole('heading', { name: 'Wingspan is in your library!' })).toBeVisible()
    const games = await (await request.get('/api/games')).json()
    expect(games).toContainEqual(expect.objectContaining({ name: 'Wingspan', difficulty: 2.4 }))
  })

  test('adds a Game with a player count, shown on its page', async ({ page }) => {
    await openAddPage(page)

    await page.getByLabel('Name').fill('Wingspan')
    await page.getByLabel('Minimum players').fill('1')
    await page.getByLabel('Maximum players').fill('5')
    await page.getByRole('button', { name: 'Add to library' }).click()
    await page.getByRole('button', { name: 'Back to the library' }).click()
    await page.getByRole('link', { name: 'Wingspan' }).click()

    await expect(page.getByTestId('banner-subtitle')).toHaveText('1–5 players')
    await page.reload()
    await expect(page.getByTestId('banner-subtitle')).toHaveText('1–5 players')
  })

  test('rejects a player count with only a minimum or a maximum below it, without adding the Game', async ({ page, request }) => {
    await openAddPage(page)
    const maximumField = page.getByLabel('Maximum players')

    await page.getByLabel('Name').fill('Wingspan')
    await page.getByLabel('Minimum players').fill('4')
    await page.getByRole('button', { name: 'Add to library' }).click()
    await expect(maximumField).toHaveAccessibleDescription('Fill in the maximum too')

    await maximumField.fill('2')
    await page.getByRole('button', { name: 'Add to library' }).click()
    await expect(maximumField).toHaveAccessibleDescription('Can\'t be below the minimum')
    expect(await (await request.get('/api/games')).json()).toHaveLength(2)
  })

  test('rejects a Difficulty above 5 without adding the Game', async ({ page, request }) => {
    await openAddPage(page)

    await page.getByLabel('Name').fill('Wingspan')
    await page.getByLabel('Difficulty').fill('5.5')
    await page.getByRole('button', { name: 'Add to library' }).click()

    await expect(page.getByText('Enter a number from 1 to 5')).toBeVisible()
    await expect(page).toHaveURL('/games/new')
    expect(await (await request.get('/api/games')).json()).toHaveLength(2)
  })

  test('keeps the submit button yellow while saving, also when pressed', async ({ page }) => {
    await openAddPage(page)
    const answer = await holdRequests(page, '/api/games')
    const submitButton = page.getByRole('button', { name: 'Add to library' })
    await page.getByLabel('Name').fill('Wingspan')
    await submitButton.click()

    await expect(submitButton).toBeDisabled()
    expect(await settledBackground(submitButton)).toBe(YOURS_COLOR)
    expect(await pressAndReadBackground(submitButton)).toBe(YOURS_COLOR)

    answer()
    await expect(page.getByRole('heading', { name: 'Wingspan is in your library!' })).toBeVisible()
  })

  test('shows the submit button in its hover colour while pressed', async ({ page }) => {
    await openAddPage(page)

    expect(await pressAndReadBackground(page.getByRole('button', { name: 'Add to library' }))).toBe(HOUSE_COLOR)
  })

  test('flags a name already in the Library while typing', async ({ page }) => {
    await openAddPage(page)

    await page.getByLabel('Name').fill('cascadia')

    await expect(page.getByText('This Game is already in your library')).toBeVisible()
  })

  test('closes without saving and without asking', async ({ page, request }) => {
    await openAddPage(page)

    await page.getByLabel('Name').fill('Wingspan')
    await page.getByRole('button', { name: 'Close' }).click()

    await expect(page).toHaveURL('/')
    await expect(page.getByTestId('game-name')).toHaveText(['Brass', 'Cascadia'])
    expect(await (await request.get('/api/games')).json()).toHaveLength(2)
  })
})

test('opens the add page from the empty Library\'s invitation', async ({ page }) => {
  await page.goto('/')

  await page.getByTestId('library-empty').getByRole('link', { name: 'Add a game' }).click()

  await expect(page).toHaveURL('/games/new')
  await expect(page.getByRole('heading', { name: 'The basics' })).toBeVisible()
})

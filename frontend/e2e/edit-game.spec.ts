import { holdRequests } from './utils/hold-requests'
import { openQuickActions, quickActionsSheet, swipeSheetDownByButton } from './utils/quick-actions'
import { createGame, tagNamesByGame } from './utils/tags'
import { expect, test } from './utils/test'

test.describe('edit page', () => {
  test.use({
    library: ['Brass', 'Cascadia'],
  })

  test('edits a Game\'s name and Difficulty from the dashboard', async ({ page }) => {
    await page.goto('/')
    await openQuickActions(page, 'Cascadia')
    await page.getByRole('button', { name: 'Edit game' }).click()

    await expect(page).toHaveURL('/games/2/edit')
    await expect(page.getByRole('heading', { name: 'Edit game' })).toBeVisible()
    await expect(page.getByLabel('Name')).toHaveValue('Cascadia')
    await page.getByLabel('Name').fill('Azul')
    await page.getByLabel('Difficulty').fill('1,8')
    await page.getByRole('button', { name: 'Save' }).click()

    await expect(page).toHaveURL('/')
    await expect(page.getByTestId('game-name')).toHaveText(['Azul', 'Brass'])
    await expect(quickActionsSheet(page)).toBeHidden()

    await page.getByRole('link', { name: 'Azul' }).click()
    await expect(page.getByText('Difficulty 1.8')).toBeVisible()
  })

  test('changes a player count and clears it again', async ({ page, request }) => {
    await createGame(request, {
      name: 'Hanabi',
      minPlayers: 2,
      maxPlayers: 5,
      difficulty: 1.7,
    })
    await page.goto('/games/3')
    await expect(page.getByTestId('banner-subtitle')).toHaveText('2–5 players · Difficulty 1.7')

    await page.getByRole('link', { name: 'Edit game' }).click()
    await page.getByLabel('Maximum players').fill('2')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByTestId('banner-subtitle')).toHaveText('2 players · Difficulty 1.7')
    await page.reload()
    await expect(page.getByTestId('banner-subtitle')).toHaveText('2 players · Difficulty 1.7')

    await page.getByRole('link', { name: 'Edit game' }).click()
    await page.getByLabel('Minimum players').fill('')
    await page.getByLabel('Maximum players').fill('')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByTestId('banner-subtitle')).toHaveText('Difficulty 1.7')
    await page.reload()
    await expect(page.getByTestId('banner-subtitle')).toHaveText('Difficulty 1.7')
  })

  test('leaves neither the edit page nor the open sheet behind in the back history', async ({ page }) => {
    const pageBeforeDashboard = '/games/new'
    await page.goto(pageBeforeDashboard)
    await page.goto('/')
    await openQuickActions(page, 'Cascadia')
    await page.getByRole('button', { name: 'Edit game' }).click()
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page).toHaveURL('/')

    await page.goBack()

    await expect(page).toHaveURL(pageBeforeDashboard)
  })

  test('returns to the Library when the page was opened directly, without staying in the back history', async ({ page }) => {
    const pageBefore = '/games/new'
    await page.goto(pageBefore)
    await page.goto('/games/2/edit')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page).toHaveURL('/')

    await page.goBack()

    await expect(page).toHaveURL(pageBefore)
  })

  test('opens from the pencil on the Game page, and returns there after closing and after saving', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Cascadia' }).click()

    await page.getByRole('link', { name: 'Edit game' }).click()
    await page.getByLabel('Name').fill('Azul')
    await page.getByRole('button', { name: 'Close' }).click()
    await expect(page).toHaveURL('/games/2')
    await expect(page.getByRole('heading', { name: 'Cascadia' })).toBeVisible()

    await page.getByRole('link', { name: 'Edit game' }).click()
    await page.getByLabel('Name').fill('Azul')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page).toHaveURL('/games/2')
    await expect(page.getByRole('heading', { name: 'Azul' })).toBeVisible()

    await page.getByRole('button', { name: 'Back' }).click()
    await expect(page).toHaveURL('/')
  })

  test('takes a Tag off and adds another', async ({ page, request }) => {
    await createGame(request, {
      name: 'Hanabi',
      tags: ['Co-op'],
    })
    await page.goto('/games/3/edit')

    await page.getByRole('button', { name: 'Co-op' }).click()
    await page.getByRole('combobox', { name: 'Tags' }).pressSequentially('Cards')
    await page.getByRole('button', { name: 'Save' }).click()

    await expect(page).toHaveURL('/')
    expect((await tagNamesByGame(request)).Hanabi).toEqual(['Cards'])
  })

  test('can\'t be saved again while saving', async ({ page }) => {
    const answer = await holdRequests(page, '/api/games/*')
    await page.goto('/')
    await page.getByRole('link', { name: 'Cascadia' }).click()
    await page.getByRole('link', { name: 'Edit game' }).click()

    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('button', { name: 'Save' })).toBeDisabled()
    answer()

    await expect(page).toHaveURL('/games/2')
  })

  test('stays on the dashboard when the sheet is swiped down by "Edit game"', async ({ page }) => {
    await page.goto('/')
    await openQuickActions(page, 'Cascadia')

    await swipeSheetDownByButton(page, 'Edit game')

    await expect(quickActionsSheet(page)).toBeHidden()
    await expect(page).toHaveURL('/')
  })
})

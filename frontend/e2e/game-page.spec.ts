import { sectionChips, startCondensedRules } from './utils/condensed-rules'
import { holdRequests } from './utils/hold-requests'
import { askToDelete, confirmDelete } from './utils/quick-actions'
import { headingField, saveButton } from './utils/section-editor'
import { expect, test } from './utils/test'
import { WAYS_TO_GO_BACK } from './utils/ways-to-go-back'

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

  await page.goForward()
  await expect(page).toHaveURL('/games/1')
})

test('opens the Condensed rules from the hero card once the Game has a Section', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Brass' }).click()
  await page.getByRole('button', { name: 'Back' }).click()
  const heroCard = page.getByTestId('hero-card')
  await expect(heroCard.getByRole('link')).toHaveText('Open game')

  await heroCard.getByRole('link', { name: 'Open game' }).click()
  await page.getByRole('link', { name: 'No condensed rules yet' }).click()
  await page.getByRole('link', { name: 'Start empty' }).click()
  await headingField(page).fill('Setup')
  await saveButton(page).click()
  await expect(sectionChips(page)).toHaveText(['Setup'])
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page).toHaveURL('/games/1')
  await page.getByRole('button', { name: 'Back' }).click()

  await expect(heroCard.getByRole('link')).toHaveText('Open rules')
  await heroCard.getByRole('link', { name: 'Open rules' }).click()
  await expect(page).toHaveURL('/games/1/condensed-rules')
  await expect(sectionChips(page)).toHaveText(['Setup'])
})

for (const [description, goBack] of WAYS_TO_GO_BACK) {
  test.describe(`going back from the Condensed rules with ${description}`, () => {
    test.beforeEach(async ({ page, request }) => {
      await startCondensedRules(request, 1, ['Setup', 'End'])
      await page.goto('/')
      await page.getByRole('link', { name: 'Brass' }).click()
      await expect(page.getByRole('heading', { name: 'Brass' })).toBeVisible()
    })

    test('leads through the Game page to the dashboard when they were opened there', async ({ page }) => {
      await goBack(page)
      await page.getByRole('link', { name: 'Open rules' }).click()
      await expect(sectionChips(page)).toHaveText(['Setup', 'End'])

      await goBack(page)
      await expect(page).toHaveURL('/games/1')
      await expect(page.getByRole('link', { name: 'Condensed rules' })).toBeVisible()
      await goBack(page)
      await expect(page).toHaveURL('/')
      await expect(page.getByTestId('library-count')).toHaveText('2 games')
    })

    test('takes one step to the Game page when they were opened there', async ({ page }) => {
      await page.getByRole('link', { name: 'Condensed rules' }).click()
      await expect(sectionChips(page)).toHaveText(['Setup', 'End'])

      await goBack(page)
      await expect(page).toHaveURL('/games/1')
      await goBack(page)
      await expect(page).toHaveURL('/')
    })
  })
}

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

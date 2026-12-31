import { editButton, sectionHandle } from './utils/arrange-sections'
import { createSection, startCondensedRules } from './utils/condensed-rules'
import { createExpansion, switchExpansionOff } from './utils/expansions'
import { createHouseRule, failHouseRuleRequests, houseRuleSwitch } from './utils/house-rules'
import { blockIconifyApi, iconBeside, iconIn } from './utils/icons'
import { confirmDelete, openQuickActions } from './utils/quick-actions'
import { enterTag } from './utils/tags'
import { expect, test } from './utils/test'
import { toasts } from './utils/toasts'

test.describe('without the Iconify API', () => {
  test.use({
    library: ['Cascadia'],
  })

  test('shows the icons of the Library tab and the Add button', async ({ page }) => {
    const requested = await blockIconifyApi(page)
    await page.goto('/')

    const libraryTab = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'library' })
    await expect(iconIn(libraryTab)).toBeVisible()
    await expect(iconIn(page.getByRole('link', { name: 'Add a game' }))).toBeVisible()
    expect(requested).toEqual([])
  })

  test('shows the icons of the search button and the search screen', async ({ page }) => {
    const requested = await blockIconifyApi(page)
    await page.goto('/')

    const searchButton = page.getByRole('link', { name: 'Search' })
    await expect(iconIn(searchButton)).toBeVisible()
    await searchButton.click()
    const searchField = page.getByRole('textbox', { name: 'Search games' })
    await expect(searchField).toBeFocused()
    await expect(iconBeside(searchField)).toBeVisible()
    await page.keyboard.type('xyz')
    await expect(iconBeside(page.getByRole('heading', { name: 'No games match' }))).toBeVisible()
    expect(requested).toEqual([])
  })

  test('shows the icons of the add page', async ({ page }) => {
    const requested = await blockIconifyApi(page)
    await page.goto('/games/new')
    await enterTag(page, 'Solo')

    await expect(iconIn(page.getByRole('button', { name: 'Close' }))).toBeVisible()
    await expect(iconIn(page.getByRole('button', { name: 'Solo' }))).toBeVisible()
    await expect(iconIn(page.getByRole('button', { name: 'Show options' }))).toBeVisible()
    expect(requested).toEqual([])
  })

  test('shows the icons of the Game page\'s back and edit buttons', async ({ page }) => {
    const requested = await blockIconifyApi(page)
    await page.goto('/games/1')

    await expect(iconIn(page.getByRole('button', { name: 'Back' }))).toBeVisible()
    await expect(iconIn(page.getByRole('link', { name: 'Edit game' }))).toBeVisible()
    expect(requested).toEqual([])
  })

  test('shows the icons of the Condensed rules, from the Game page\'s card to starting them', async ({ page }) => {
    const requested = await blockIconifyApi(page)
    await page.goto('/games/1')

    const card = page.getByRole('link', { name: 'No condensed rules yet' })
    await expect(iconIn(card)).toBeVisible()
    await card.click()
    await expect(iconIn(page.getByRole('button', { name: 'Start with sections' }))).toHaveCount(2)
    await expect(iconIn(page.getByRole('link', { name: 'Start empty' }))).toHaveCount(2)
    await expect(iconBeside(page.getByRole('heading', { name: 'No condensed rules yet' }))).toBeVisible()
    await expect(iconIn(page.getByRole('button', { name: 'Back' }))).toBeVisible()
    expect(requested).toEqual([])
  })

  test('shows the icons for writing Sections', async ({ page, request }) => {
    const requested = await blockIconifyApi(page)
    await startCondensedRules(request, 1, ['Setup'])
    await page.goto('/games/1/condensed-rules')
    await expect(iconIn(page.getByRole('link', { name: 'Add section' }))).toBeVisible()
    await expect(iconIn(page.getByRole('link', { name: 'Edit Setup' }))).toBeVisible()
    await page.getByRole('link', { name: 'Add text to Setup' }).click()

    await expect(iconIn(page.getByRole('toolbar', { name: 'Formatting' }))).toHaveCount(4)
    expect(requested).toEqual([])
  })

  test('shows the icons when every Section is hidden', async ({ page, request }) => {
    const requested = await blockIconifyApi(page)
    const { id: expansionId } = await createExpansion(request, 1, 'Landmarks')
    await createSection(request, 1, { heading: 'Setup', expansionId })
    await switchExpansionOff(request, 1, expansionId)
    await page.goto('/games/1/condensed-rules')

    await expect(iconIn(page.getByRole('link', { name: 'Add a base-game section' }))).toBeVisible()
    await expect(iconBeside(page.getByRole('heading', { name: 'Every section is from an expansion that\'s off' }))).toBeVisible()
    await expect(iconIn(page.getByRole('button', { name: 'Back' }))).toBeVisible()
    await expect(iconIn(page.getByRole('link', { name: 'Add section' }))).toBeVisible()
    await expect(iconIn(page.getByRole('link', { name: 'Arrange sections' }))).toBeVisible()
    expect(requested).toEqual([])
  })

  test('shows the icons for arranging Sections', async ({ page, request }) => {
    const requested = await blockIconifyApi(page)
    await startCondensedRules(request, 1, ['Setup', 'End'])
    await page.goto('/games/1/condensed-rules')
    await expect(iconIn(page.getByRole('link', { name: 'Arrange sections' }))).toBeVisible()
    await page.getByRole('link', { name: 'Arrange sections' }).click()

    await expect(iconIn(page.getByText('and drag to reorder'))).toBeVisible()
    for (const heading of ['Setup', 'End']) {
      await expect(iconIn(sectionHandle(page, heading))).toBeVisible()
      await expect(iconIn(editButton(page, heading))).toBeVisible()
      await expect(iconIn(page.getByRole('button', { name: `Delete ${heading}` }))).toBeVisible()
    }
    expect(requested).toEqual([])
  })

  test('shows the icons of the House rules, from the Game page\'s card to deleting one', async ({ page, request }) => {
    const requested = await blockIconifyApi(page)
    await page.goto('/games/1')
    const card = page.getByRole('link', { name: 'House rules' })
    await expect(iconIn(card)).toBeVisible()
    await card.click()
    await expect(iconIn(page.getByRole('link', { name: 'Add your first rule' }))).toBeVisible()

    await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1')
    await expect(iconIn(card)).toHaveCount(2)
    await card.click()
    await expect(iconBeside(page.getByRole('heading', { name: 'House rules', level: 1 }))).toBeVisible()
    await expect(iconIn(page.getByRole('button', { name: 'Back' }))).toBeVisible()
    await expect(iconIn(page.getByRole('link', { name: 'Add rule' }))).toBeVisible()
    const houseRule = page.getByRole('link', { name: 'No snacks.' })
    await expect(iconIn(houseRule)).toBeVisible()
    await houseRule.click()
    await expect(iconBeside(page.getByRole('banner').getByRole('heading'))).toBeVisible()
    await expect(iconIn(page.getByRole('button', { name: 'Delete house rule' }))).toBeVisible()
    expect(requested).toEqual([])
  })

  test('shows the icons of a toast', async ({ page, request }) => {
    const requested = await blockIconifyApi(page)
    await createHouseRule(request, 1, { text: 'No snacks.' })
    await failHouseRuleRequests(page)
    await page.goto('/games/1/house-rules')
    await houseRuleSwitch(page, 'No snacks.').click()

    await expect(iconIn(toasts(page))).toHaveCount(2)
    await expect(iconIn(toasts(page).getByRole('button', { name: 'Close' }))).toBeVisible()
    expect(requested).toEqual([])
  })

  test('shows the icons of the quick actions, up to deleting the Game', async ({ page }) => {
    const requested = await blockIconifyApi(page)
    const neverAnswer = (): void => {}
    await page.route('/api/games/*', neverAnswer)
    await page.goto('/')

    await expect(iconIn(page.getByRole('button', { name: 'Quick actions for Cascadia' }))).toBeVisible()
    await openQuickActions(page, 'Cascadia')
    await expect(iconIn(page.getByRole('button', { name: 'Edit game' }))).toBeVisible()
    await expect(iconIn(page.getByRole('button', { name: 'Delete game' }))).toBeVisible()
    await page.getByRole('button', { name: 'Delete game' }).click()
    await expect(page.getByRole('heading', { name: 'Delete Cascadia?' })).toBeVisible()
    await confirmDelete(page)
    await expect(iconIn(page.getByRole('button', { name: 'Delete game' }))).toBeVisible()
    expect(requested).toEqual([])
  })
})

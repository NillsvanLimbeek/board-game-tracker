import { createSection, sectionChips } from './utils/condensed-rules'
import { addExpansion, createExpansion, expansionRow, expansionSwitch, failExpansionRequests, nameField, recordSavedStates, rowNames } from './utils/expansions'
import { readGame } from './utils/games'
import { holdRequests } from './utils/hold-requests'
import { createHouseRule, houseRulesCard, listedHouseRules, switchHouseRuleOff } from './utils/house-rules'
import { goBackTwice, openQuickActions, quickActionsSheet } from './utils/quick-actions'
import { settledBackground, YOURS_COLOR } from './utils/settled-background'
import { expect, test } from './utils/test'
import { toasts } from './utils/toasts'

test.use({
  library: ['Cascadia', 'Spirit Island'],
})

test.describe('adding', () => {
  test('adds Expansions switched on and last in the list, starting from only "Base game"', async ({ page }) => {
    await page.goto('/games/1')
    await expect(page.getByRole('heading', { name: 'Expansions owned' })).toBeVisible()
    await expect(rowNames(page)).toHaveText(['Base game'])
    await expect(page.getByText('Always on')).toBeVisible()
    await expect(page.getByRole('switch')).toHaveCount(0)

    await addExpansion(page, 'Rivers')
    await expect(rowNames(page)).toHaveText(['Base game', 'Rivers'])
    await addExpansion(page, ' Landmarks ')

    await expect(rowNames(page)).toHaveText(['Base game', 'Rivers', 'Landmarks'])
    await expect(expansionSwitch(page, 'Landmarks')).toBeChecked()
    await expect(nameField(page)).toBeHidden()
    await page.reload()
    await expect(rowNames(page)).toHaveText(['Base game', 'Rivers', 'Landmarks'])
  })

  test('keeps the Add button yellow while saving', async ({ page }) => {
    await page.goto('/games/1')
    const answer = await holdRequests(page, '/api/games/1/expansions')
    await addExpansion(page, 'Rivers')

    const addButton = page.getByRole('button', { name: 'Add', exact: true })
    await expect(addButton).toBeDisabled()
    expect(await settledBackground(addButton)).toBe(YOURS_COLOR)

    answer()
    await expect(rowNames(page)).toHaveText(['Base game', 'Rivers'])
  })

  test('shows an inline error for an empty or taken name', async ({ page, request }) => {
    await createExpansion(request, 1, 'Landmarks')
    await page.goto('/games/1')

    await addExpansion(page, '  ')
    await expect(page.getByText('Enter a name')).toBeVisible()

    await nameField(page).fill('landmarks ')
    await page.getByRole('button', { name: 'Add', exact: true }).click()
    await expect(page.getByText('This Game already has this Expansion')).toBeVisible()
    expect((await readGame(request, 1))?.expansions).toHaveLength(1)
  })

  test('shows an inline error for a name that was taken elsewhere meanwhile', async ({ page, request }) => {
    await page.goto('/games/1')
    await expect(rowNames(page)).toHaveText(['Base game'])
    await createExpansion(request, 1, 'Landmarks')

    await addExpansion(page, 'landmarks')

    await expect(page.getByText('This Game already has this Expansion')).toBeVisible()
    await expect(nameField(page)).toHaveValue('landmarks')
    await expect(rowNames(page)).toHaveText(['Base game', 'Landmarks'])
  })

  test('keeps the typed name with an error when adding fails, until trying again works', async ({ page }) => {
    await page.goto('/games/1')
    await failExpansionRequests(page)

    await addExpansion(page, 'Landmarks')
    await expect(page.getByRole('alert')).toHaveText('Couldn\'t add the Expansion. Try again.')
    await expect(nameField(page)).toHaveValue('Landmarks')

    await page.unrouteAll()
    await page.getByRole('button', { name: 'Add', exact: true }).click()
    await expect(rowNames(page)).toHaveText(['Base game', 'Landmarks'])
  })
})

test.describe('switching', () => {
  test('keeps its state after reloading', async ({ page, request }) => {
    await createExpansion(request, 1, 'Landmarks')
    await createExpansion(request, 1, 'Rivers')
    await page.goto('/games/1')

    await expansionSwitch(page, 'Landmarks').click()
    await expect(expansionSwitch(page, 'Landmarks')).not.toBeChecked()
    await expect.poll(async () => (await readGame(request, 1))?.expansions).toMatchObject([
      { active: false },
      { active: true },
    ])

    await page.reload()
    await expect(expansionSwitch(page, 'Landmarks')).not.toBeChecked()
    await expect(expansionSwitch(page, 'Rivers')).toBeChecked()
  })

  test('goes back with an error when it can\'t be saved', async ({ page, request }) => {
    await createExpansion(request, 1, 'Landmarks')
    await page.goto('/games/1')
    await expect(expansionSwitch(page, 'Landmarks')).toBeChecked()
    await failExpansionRequests(page)
    const answer = await holdRequests(page, '/api/games')

    await expansionSwitch(page, 'Landmarks').click()

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t save the switch for Landmarks. Try again.')
    await expect(expansionSwitch(page, 'Landmarks')).toBeChecked()
    answer()
  })

  test('shows that the switch couldn\'t be saved, also when renaming started meanwhile', async ({ page, request }) => {
    await createExpansion(request, 1, 'Landmarks')
    await page.goto('/games/1')
    await failExpansionRequests(page)
    const answer = await holdRequests(page, '/api/games/1/expansions/*')
    await expansionSwitch(page, 'Landmarks').click()
    await openQuickActions(page, 'Landmarks')
    await page.getByRole('button', { name: 'Rename' }).click()
    await expect(nameField(page)).toBeVisible()
    answer()

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t save the switch for Landmarks. Try again.')
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(expansionSwitch(page, 'Landmarks')).toBeChecked()
  })

  test('shows the error too when it fails after opening the House rules', async ({ page, request }) => {
    await createExpansion(request, 1, 'Landmarks')
    await page.goto('/games/1')
    await failExpansionRequests(page)
    const answer = await holdRequests(page, '/api/games/1/expansions/*')
    await expansionSwitch(page, 'Landmarks').click()
    await expect(expansionSwitch(page, 'Landmarks')).not.toBeChecked()
    await houseRulesCard(page).click()
    await expect(page.getByRole('heading', { name: 'House rules', level: 1 })).toBeVisible()
    answer()

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t save the switch for Landmarks. Try again.')
    await page.getByRole('button', { name: 'Back' }).click()
    await expect(expansionSwitch(page, 'Landmarks')).toBeChecked()
  })

  test('announces the error too when it fails while a sheet is open', async ({ page, request }) => {
    await createExpansion(request, 1, 'Landmarks')
    await page.goto('/games/1')
    await failExpansionRequests(page)
    const answer = await holdRequests(page, '/api/games/1/expansions/*')
    await expansionSwitch(page, 'Landmarks').click()
    await openQuickActions(page, 'Landmarks')
    answer()

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t save the switch for Landmarks. Try again.')
    await expect(quickActionsSheet(page)).toBeVisible()
  })

  test('names each Expansion when two can\'t be saved', async ({ page, request }) => {
    await createExpansion(request, 1, 'Landmarks')
    await createExpansion(request, 1, 'Rivers')
    await page.goto('/games/1')
    await failExpansionRequests(page)
    const answer = await holdRequests(page, '/api/games/1/expansions/*')

    await expansionSwitch(page, 'Landmarks').click()
    await expansionSwitch(page, 'Rivers').click()
    answer()

    await expect(page.getByRole('alert')).toHaveText([
      'Couldn\'t save the switch for Landmarks. Try again.',
      'Couldn\'t save the switch for Rivers. Try again.',
    ])
  })

  test('saves quick taps in the order they were made', async ({ page, request }) => {
    await createExpansion(request, 1, 'Landmarks')
    await page.goto('/games/1')
    const savedStates = recordSavedStates(page)
    const answer = await holdRequests(page, '/api/games/1/expansions/*')

    await expansionSwitch(page, 'Landmarks').click()
    await expansionSwitch(page, 'Landmarks').click()
    await expansionSwitch(page, 'Landmarks').click()
    await expect(expansionSwitch(page, 'Landmarks')).not.toBeChecked()
    answer()

    await expect.poll(() => savedStates).toEqual([false, true, false])
    expect((await readGame(request, 1))?.expansions).toMatchObject([
      { active: false },
    ])
    await expect(expansionSwitch(page, 'Landmarks')).not.toBeChecked()
  })
})

test.describe('renaming', () => {
  test.beforeEach(async ({ page, request }) => {
    await createExpansion(request, 1, 'Landmarks')
    await createExpansion(request, 1, 'Rivers')
    await page.goto('/games/1')
    await openQuickActions(page, 'Landmarks')
    await page.getByRole('button', { name: 'Rename' }).click()
    await expect(quickActionsSheet(page)).toBeHidden()
  })

  test('renames in the row, where only the case may change too', async ({ page }) => {
    await expect(nameField(page)).toBeFocused()
    await expect(nameField(page)).toHaveValue('Landmarks')

    await nameField(page).fill('LANDMARKS')
    await page.getByRole('button', { name: 'Save' }).click()

    await expect(nameField(page)).toBeHidden()
    await expect(rowNames(page)).toHaveText(['Base game', 'LANDMARKS', 'Rivers'])
    await page.reload()
    await expect(rowNames(page)).toHaveText(['Base game', 'LANDMARKS', 'Rivers'])
  })

  test('keeps the Save button yellow while saving', async ({ page }) => {
    const answer = await holdRequests(page, '/api/games/1/expansions/*')
    await nameField(page).fill('Sights')
    const saveButton = page.getByRole('button', { name: 'Save' })
    await saveButton.click()

    await expect(saveButton).toBeDisabled()
    expect(await settledBackground(saveButton)).toBe(YOURS_COLOR)

    answer()
    await expect(rowNames(page)).toHaveText(['Base game', 'Sights', 'Rivers'])
  })

  test('shows an inline error for an empty name, or one of another Expansion', async ({ page }) => {
    await nameField(page).fill('')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByText('Enter a name')).toBeVisible()

    await nameField(page).fill('rivers')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByText('This Game already has this Expansion')).toBeVisible()
  })

  test('keeps the typed name with an error when saving fails, and the old one when cancelled', async ({ page }) => {
    await failExpansionRequests(page)

    await nameField(page).fill('Sights')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('alert')).toHaveText('Couldn\'t rename the Expansion. Try again.')
    await expect(toasts(page)).toHaveCount(0)
    await expect(nameField(page)).toHaveValue('Sights')

    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(rowNames(page)).toHaveText(['Base game', 'Landmarks', 'Rivers'])
  })

  test('keeps a failed rename on the screen while another Expansion is renamed', async ({ page }) => {
    await failExpansionRequests(page)
    await nameField(page).fill('Sights')
    const answer = await holdRequests(page, '/api/games/1/expansions/*')
    await page.getByRole('button', { name: 'Save' }).click()

    await openQuickActions(page, 'Rivers')
    await page.getByRole('button', { name: 'Rename' }).click()
    await expect(nameField(page)).toHaveCount(2)
    answer()

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t rename the Expansion. Try again.')
    await expect(nameField(page).first()).toHaveValue('Sights')
    await expect(nameField(page).last()).toHaveValue('Rivers')
  })

  test('leaves the focus out of the form when the sheet of another row is dismissed', async ({ page }) => {
    await openQuickActions(page, 'Rivers')
    await page.keyboard.press('Escape')

    await expect(quickActionsSheet(page)).toBeHidden()
    await expect(nameField(page)).toBeVisible()
    await expect(nameField(page)).not.toBeFocused()
  })
})

test.describe('deleting', () => {
  test.beforeEach(async ({ page, request }) => {
    await createExpansion(request, 1, 'Landmarks')
    await createExpansion(request, 1, 'Rivers')
    await page.goto('/')
    await page.getByRole('link', { name: 'Cascadia' }).click()
    await openQuickActions(page, 'Landmarks')
  })

  test('deletes the Expansion once confirmed, staying on the Game', async ({ page, request }) => {
    await page.getByRole('button', { name: 'Delete expansion' }).click()
    await expect(page.getByRole('heading', { name: 'Delete Landmarks?' })).toBeVisible()
    await expect(quickActionsSheet(page)).not.toContainText('will be deleted too')
    expect((await readGame(request, 1))?.expansions).toHaveLength(2)
    await page.getByRole('button', { name: 'Delete expansion' }).click()

    await expect(quickActionsSheet(page)).toBeHidden()
    await expect(page).toHaveURL('/games/1')
    await expect(rowNames(page)).toHaveText(['Base game', 'Rivers'])
    expect((await readGame(request, 1))?.expansions).toHaveLength(1)
  })

  test('leaves the Expansion when cancelled, and closes by going back', async ({ page, request }) => {
    await page.getByRole('button', { name: 'Delete expansion' }).click()
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page.getByRole('button', { name: 'Rename' })).toBeVisible()

    await page.goBack()

    await expect(quickActionsSheet(page)).toBeHidden()
    await expect(page).toHaveURL('/games/1')
    expect((await readGame(request, 1))?.expansions).toHaveLength(2)
  })

  test('keeps the question open when going back while it\'s being deleted', async ({ page }) => {
    const answer = await holdRequests(page, '/api/games/1/expansions/*')
    await page.getByRole('button', { name: 'Delete expansion' }).click()
    await page.getByRole('button', { name: 'Delete expansion' }).click()
    await expect(page.getByRole('button', { name: 'Delete expansion' })).toBeDisabled()

    await goBackTwice(page)
    await expect(page.getByRole('heading', { name: 'Delete Landmarks?' })).toBeVisible()

    answer()
    await expect(quickActionsSheet(page)).toBeHidden()
    await expect(page).toHaveURL('/games/1')
    await expect(rowNames(page)).toHaveText(['Base game', 'Rivers'])
  })

  test('shows an error when deleting fails', async ({ page }) => {
    await failExpansionRequests(page)

    await page.getByRole('button', { name: 'Delete expansion' }).click()
    await page.getByRole('button', { name: 'Delete expansion' }).click()

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t delete the Expansion. Try again.')
    await expect(quickActionsSheet(page)).toBeVisible()
  })
})

test('shows how many Sections and House rules an Expansion has, whether they\'re on or off', async ({ page, request }) => {
  const landmarks = await createExpansion(request, 1, 'Landmarks')
  const rivers = await createExpansion(request, 1, 'Rivers')
  await createExpansion(request, 1, 'Trails')
  await createSection(request, 1, { heading: 'Setup' })
  await createSection(request, 1, { heading: 'Landmark setup', expansionId: landmarks.id })
  await createSection(request, 1, { heading: 'Landmark scoring', expansionId: landmarks.id })
  const riverSetup = await createSection(request, 1, { heading: 'River setup', expansionId: rivers.id })
  await createHouseRule(request, 1, { text: 'Fish first.', expansionId: rivers.id })
  const { id: switchedOffId } = await createHouseRule(request, 1, { text: 'No boats.', expansionId: rivers.id })
  await switchHouseRuleOff(request, 1, switchedOffId)
  await createHouseRule(request, 1, { text: 'No snacks.', sectionId: riverSetup.id })

  await page.goto('/games/1')

  await expect(expansionRow(page, 'Landmarks')).toContainText('+2 rules')
  await expect(expansionRow(page, 'Rivers')).toContainText('+3 rules')
  await expect(expansionRow(page, 'Trails')).toContainText('No rules yet')
  await expansionSwitch(page, 'Landmarks').click()
  await expect(expansionSwitch(page, 'Landmarks')).not.toBeChecked()
  await expect(expansionRow(page, 'Landmarks')).toContainText('+2 rules')
})

test.describe('deleting an Expansion with Sections', () => {
  test('says how many go with it, and leaves those of the base game', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Landmarks')
    const setup = await createSection(request, 1, { heading: 'Setup' })
    await createSection(request, 1, { heading: 'Landmark setup', expansionId })
    await createSection(request, 1, { heading: 'Landmark scoring', expansionId })
    await page.goto('/games/1')
    await openQuickActions(page, 'Landmarks')

    await page.getByRole('button', { name: 'Delete expansion' }).click()
    await expect(quickActionsSheet(page)).toContainText('Its 2 sections will be deleted too. This can\'t be undone.')
    await page.getByRole('button', { name: 'Delete expansion' }).click()

    await expect(rowNames(page)).toHaveText(['Base game'])
    await page.getByRole('link', { name: 'Condensed rules' }).click()
    await expect(sectionChips(page)).toHaveText(['Setup'])
    expect((await readGame(request, 1))?.sections).toEqual([setup])
  })

  test('brings the start back when those were the last Sections', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Landmarks')
    await createSection(request, 1, { heading: 'Landmark setup', expansionId })
    await page.goto('/games/1')
    await openQuickActions(page, 'Landmarks')
    const answer = await holdRequests(page, '/api/games')

    await page.getByRole('button', { name: 'Delete expansion' }).click()
    await expect(quickActionsSheet(page)).toContainText('Its 1 section will be deleted too.')
    await page.getByRole('button', { name: 'Delete expansion' }).click()

    await page.getByRole('link', { name: 'No condensed rules yet' }).click()
    await expect(page.getByRole('button', { name: 'Start with sections' })).toBeVisible()
    answer()
  })
})

test.describe('deleting an Expansion with House rules', () => {
  test('says how many go with it and how many stay for the whole game', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Landmarks')
    const setup = await createSection(request, 1, { heading: 'Landmark setup', expansionId })
    await createHouseRule(request, 1, { text: 'Deal two.', sectionId: setup.id, expansionId })
    await createHouseRule(request, 1, { text: 'No snacks.', expansionId })
    await createHouseRule(request, 1, { text: 'Read aloud.', sectionId: setup.id })
    await createHouseRule(request, 1, { text: 'Unrelated.' })
    await page.goto('/games/1')
    await openQuickActions(page, 'Landmarks')
    // Only the cached Games can show the result while the refetch waits.
    const answer = await holdRequests(page, '/api/games')

    await page.getByRole('button', { name: 'Delete expansion' }).click()
    await expect(quickActionsSheet(page)).toContainText('Its 1 section and 2 house rules will be deleted too. 1 other house rule in its sections isn\'t lost: it moves to the whole-game house rules at the top. This can\'t be undone.')
    expect((await readGame(request, 1))?.houseRules).toHaveLength(4)
    await page.getByRole('button', { name: 'Delete expansion' }).click()

    await expect(rowNames(page)).toHaveText(['Base game'])
    await houseRulesCard(page).click()
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Whole game'])
    expect(await listedHouseRules(page)).toEqual({
      'Whole game': ['Read aloud.', 'Unrelated.'],
    })
    answer()
    expect((await readGame(request, 1))?.houseRules).toMatchObject([
      { text: 'Read aloud.', sectionId: null },
      { text: 'Unrelated.', sectionId: null },
    ])
  })

  test('says so when only House rules go with it, or only stay', async ({ page, request }) => {
    const landmarks = await createExpansion(request, 1, 'Landmarks')
    const rivers = await createExpansion(request, 1, 'Rivers')
    const setup = await createSection(request, 1, { heading: 'River setup', expansionId: rivers.id })
    await createHouseRule(request, 1, { text: 'No snacks.', expansionId: landmarks.id })
    await createHouseRule(request, 1, { text: 'Read aloud.', sectionId: setup.id })
    await createHouseRule(request, 1, { text: 'Deal two.', sectionId: setup.id })
    await page.goto('/games/1')

    await openQuickActions(page, 'Landmarks')
    await page.getByRole('button', { name: 'Delete expansion' }).click()
    await expect(quickActionsSheet(page)).toContainText('Its 1 house rule will be deleted too. This can\'t be undone.')
    await page.keyboard.press('Escape')
    await expect(quickActionsSheet(page)).toBeHidden()

    await openQuickActions(page, 'Rivers')
    await page.getByRole('button', { name: 'Delete expansion' }).click()
    await expect(quickActionsSheet(page)).toContainText('Its 1 section will be deleted too. 2 house rules in its sections aren\'t lost: they move to the whole-game house rules at the top. This can\'t be undone.')
  })
})

test('finds a Game by an Expansion and names it, unless the Game\'s own name matches', async ({ page, request }) => {
  await createExpansion(request, 2, 'Jagged Earth')
  await createExpansion(request, 2, 'Island Extras')
  await page.goto('/search')

  await page.getByRole('textbox', { name: 'Search games' }).fill('jagged')
  await expect(page.getByTestId('game-name')).toHaveText(['Spirit Island'])
  await expect(page.getByTestId('game-row')).toContainText('via Jagged Earth')

  await page.getByRole('textbox', { name: 'Search games' }).fill('island')
  await expect(page.getByTestId('game-name')).toHaveText(['Spirit Island'])
  await expect(page.getByTestId('game-row')).not.toContainText('via')
})

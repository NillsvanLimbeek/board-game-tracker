import { CANCEL_DELETING, confirmDeletingSection } from './utils/arrange-sections'
import { createSection, orderSections } from './utils/condensed-rules'
import { createExpansion, deleteExpansion, expansionSwitch, switchExpansionOff } from './utils/expansions'
import { fontsLoaded } from './utils/fonts'
import { readGame } from './utils/games'
import { holdRequests } from './utils/hold-requests'
import { askToDeleteHouseRule, changeHouseRule, confirmDeletingHouseRule, createHouseRule, deleteButton, deleteQuestion, failHouseRuleRequests, filledInLine, houseRuleCard, houseRulesCard, houseRuleSwitch, houseRuleSwitchThumb, houseRuleTexts, listedHouseRules, ruleField, sectionChoice, sectionChoiceChip, sectionChoiceScroll, switchHouseRuleOff, writingSummary } from './utils/house-rules'
import { iconIn } from './utils/icons'
import { openQuickActions, WAYS_TO_CLOSE_SHEET } from './utils/quick-actions'
import { returnToTab } from './utils/return-to-tab'
import { expansionChip, expansionChoice, formattingButton, hideKeyboardButton, leaveQuestion, listItemLayouts, nestedListText, openKeyboard, saveButton, shownText, textField, typeNestedList } from './utils/section-editor'
import { settledBackground, TRANSPARENT, YOURS_COLOR } from './utils/settled-background'
import { expect, test } from './utils/test'
import { ERROR_RING, textColors } from './utils/text-colors'

test.use({
  library: ['Too Many Bones'],
})

test('writes the first House rule from the Game page, without Condensed rules', async ({ page }) => {
  await page.goto('/games/1')
  await expect(houseRulesCard(page)).toContainText('None yet · Add one')
  await houseRulesCard(page).click()
  await expect(page.getByRole('heading', { name: 'No house rules yet' })).toBeVisible()
  await expect(page.getByText('No rules yet', { exact: true })).toBeVisible()
  await expect(page.getByText('Link one to a section and it shows up in yellow, right under that section.')).toBeVisible()

  await page.getByRole('link', { name: 'Add your first rule' }).click()
  await expect(page.getByRole('heading', { name: 'New house rule' })).toBeVisible()
  await expect(ruleField(page)).toBeFocused()
  await expect(sectionChoice(page)).toBeHidden()
  await expect(deleteButton(page)).toBeHidden()
  await page.keyboard.type('Skip flavour text.')
  await saveButton(page).click()

  await expect(page).toHaveURL('/games/1/house-rules')
  await expect(houseRuleTexts(page)).toHaveText(['Skip flavour text.'])
  await expect(page.getByText('1 rule · 1 applies right now', { exact: true })).toBeVisible()
  await expect(houseRuleSwitch(page, 'Skip flavour text.')).toBeChecked()
  await page.reload()
  await expect(houseRuleTexts(page)).toHaveText(['Skip flavour text.'])
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(houseRulesCard(page)).toContainText('1 applies right now')
})

test('lists the whole game\'s House rules first, then those per Section, the oldest first', async ({ page, request }) => {
  const { id: expansionId } = await createExpansion(request, 1, '40 Days in Daelore')
  await createSection(request, 1, { heading: 'Setup' })
  const end = await createSection(request, 1, { heading: 'End' })
  const daelore = await createSection(request, 1, { heading: 'Daelore setup', expansionId })
  await orderSections(request, 1, [daelore.id, end.id])
  await switchExpansionOff(request, 1, expansionId)
  await createHouseRule(request, 1, { text: 'Count twice.', sectionId: end.id })
  await createHouseRule(request, 1, { text: 'Skip flavour text.' })
  await createHouseRule(request, 1, { text: 'Shuffle **two** cards.', sectionId: daelore.id })
  await createHouseRule(request, 1, { text: 'No snacks.' })

  await page.goto('/games/1')
  await expect(houseRulesCard(page)).toContainText('3 apply right now')
  await houseRulesCard(page).click()
  await expect(page.getByText('4 rules · 3 apply right now', { exact: true })).toBeVisible()

  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Whole game', 'Daelore setup', 'End'])
  expect(await listedHouseRules(page)).toEqual({
    'Whole game': ['Skip flavour text.', 'No snacks.'],
    'Daelore setup': ['Shuffle two cards.'],
    'End': ['Count twice.'],
  })
  expect(await shownText(houseRuleTexts(page).nth(2))).toBe('<p>Shuffle <strong>two</strong> cards.</p>')
})

test('changes a House rule, with bold, italic and lists', async ({ page, request }) => {
  await createHouseRule(request, 1, { text: 'Skip flavour text.' })
  await page.goto('/games/1/house-rules')
  await page.getByRole('link', { name: 'Skip flavour text.' }).click()
  await expect(page.getByRole('heading', { name: 'Edit house rule' })).toBeVisible()
  await expect(ruleField(page)).toHaveText('Skip flavour text.')

  await ruleField(page).click()
  await ruleField(page).selectText()
  await formattingButton(page, 'Bold').click()
  await page.keyboard.type('Loot')
  await formattingButton(page, 'Bold').click()
  await formattingButton(page, 'Italic').click()
  await page.keyboard.type(' first')
  await formattingButton(page, 'Italic').click()
  await page.keyboard.press('Enter')
  await formattingButton(page, 'Bulleted list').click()
  await page.keyboard.type('Reveal it')
  await saveButton(page).click()

  await expect(page).toHaveURL('/games/1/house-rules')
  await expect(houseRuleTexts(page)).toContainText(['Reveal it'])
  expect((await readGame(request, 1))?.houseRules).toMatchObject([
    { text: '**Loot** *first*\n\n- Reveal it' },
  ])
  expect(await shownText(houseRuleTexts(page))).toBe('<p><strong>Loot</strong> <em>first</em></p><ul><li>Reveal it</li></ul>')
})

test('keeps a list of 11 levels in a House rule when editing again', async ({ page, request }) => {
  await page.goto('/games/1/house-rules/new')
  await ruleField(page).click()
  await typeNestedList(page, 11)
  await saveButton(page).click()

  await expect(houseRuleTexts(page)).toContainText('L11')
  expect((await readGame(request, 1))?.houseRules).toMatchObject([
    {
      text: nestedListText(11),
    },
  ])

  await page.goto('/games/1/house-rules/1')
  await ruleField(page).getByText('L11', { exact: true }).click()
  await page.keyboard.press('End')
  await page.keyboard.type('!')
  await saveButton(page).click()

  await expect(houseRuleTexts(page)).toContainText('L11!')
  expect((await readGame(request, 1))?.houseRules).toMatchObject([
    { text: `${nestedListText(11)}!` },
  ])
})

test('keeps a short word on one line at each of 11 list levels, with each level further in', async ({ page, request }) => {
  await createHouseRule(request, 1, {
    text: nestedListText(11).replaceAll('L', 'Draw'),
  })
  await page.setViewportSize({ width: 412, height: 839 })
  await page.goto('/games/1/house-rules')
  await expect(houseRuleTexts(page)).toContainText('Draw11')
  await fontsLoaded(page)

  const levels = await listItemLayouts(houseRuleTexts(page))
  expect(levels.map(({ lines }) => lines)).toEqual(Array.from({ length: 11 }).fill(1))
  const steps = levels.slice(1).map(({ left }, index) => Math.round(left - levels[index]!.left))
  expect(steps.slice(0, 2)).toEqual([24, 24])
  expect(Math.min(...steps)).toBeGreaterThanOrEqual(8)
})

test('leaves the arrow out on a 320px wide screen, so a short word stays on one line at each of 11 list levels', async ({ page, request }) => {
  await createHouseRule(request, 1, {
    text: nestedListText(11).replaceAll(/L\d+/g, 'Level'),
  })
  await page.setViewportSize({ width: 360, height: 700 })
  await page.goto('/games/1/house-rules')
  const arrow = iconIn(houseRuleCard(page, 'Level'))
  await expect(arrow).toBeVisible()
  await fontsLoaded(page)

  await page.setViewportSize({ width: 320, height: 700 })
  await expect(arrow).toBeHidden()
  const levels = await listItemLayouts(houseRuleTexts(page))
  expect(levels.map(({ lines }) => lines)).toEqual(Array.from({ length: 11 }).fill(1))
  const steps = levels.slice(1).map(({ left }, index) => Math.round(left - levels[index]!.left))
  expect(Math.min(...steps)).toBeGreaterThanOrEqual(8)

  await houseRuleCard(page, 'Level').click()
  await expect(page).toHaveURL('/games/1/house-rules/1')
})

test('gives a House rule a Section, also a hidden one, then another, then none again', async ({ page, request }) => {
  const { id: expansionId } = await createExpansion(request, 1, '40 Days in Daelore')
  await createSection(request, 1, { heading: 'Setup' })
  await createSection(request, 1, { heading: 'Daelore setup', expansionId })
  await switchExpansionOff(request, 1, expansionId)
  await page.goto('/games/1/house-rules')
  await page.getByRole('link', { name: 'Add your first rule' }).click()
  await expect(sectionChoice(page).getByRole('button')).toHaveText(['Whole game', 'Setup', 'Daelore setup'])
  await expect(sectionChoiceChip(page, 'Whole game')).toHaveAttribute('aria-pressed', 'true')

  await expect(ruleField(page)).toBeFocused()
  await page.keyboard.type('Shuffle two cards.')
  await sectionChoiceChip(page, 'Daelore setup').click()
  await saveButton(page).click()

  const headings = page.getByRole('heading', { level: 2 })
  await expect(headings).toHaveText(['Daelore setup'])
  for (const name of ['Setup', 'Whole game']) {
    await houseRuleTexts(page).click()
    await sectionChoiceChip(page, name).click()
    await expect(sectionChoiceChip(page, name)).toHaveAttribute('aria-pressed', 'true')
    await saveButton(page).click()
    await expect(headings).toHaveText([name])
  }
  await page.reload()
  await expect(headings).toHaveText(['Whole game'])
})

test.describe('a House rule for the last of many Sections', () => {
  test.beforeEach(async ({ request }) => {
    for (const heading of [
      'Setup',
      'Encounters',
      'Battle round',
      'Recovery',
      'Loot and training',
    ])
      await createSection(request, 1, { heading })
    const end = await createSection(request, 1, { heading: 'End of the day' })
    await createHouseRule(request, 1, { text: 'Count twice.', sectionId: end.id })
  })

  test('scrolls the row to the chosen Section when the screen opens', async ({ page }) => {
    await page.goto('/games/1/house-rules/1')

    await expect(sectionChoiceChip(page, 'End of the day')).toBeInViewport({ ratio: 0.99 })
    await expect(sectionChoiceChip(page, 'Whole game')).not.toBeInViewport()
  })

  test('keeps the chosen Section in view when the font loads late', async ({ page }) => {
    const loadFonts = await holdRequests(page, '**/*.woff2')
    await page.goto('/games/1/house-rules/1', { waitUntil: 'commit' })
    await expect(sectionChoiceChip(page, 'End of the day')).toBeInViewport()

    loadFonts()
    await fontsLoaded(page)

    await expect(sectionChoiceChip(page, 'End of the day')).toBeInViewport({ ratio: 0.99 })
  })

  test('leaves the row where it is when a Section was tapped before the font loads', async ({ page }) => {
    const loadFonts = await holdRequests(page, '**/*.woff2')
    await page.goto('/games/1/house-rules/1', { waitUntil: 'commit' })
    await sectionChoiceChip(page, 'Loot and training').click()
    const before = await sectionChoiceScroll(page)

    loadFonts()
    await fontsLoaded(page)

    const after = await sectionChoiceScroll(page)
    // Where the fallback font is the wider one, the row gets shorter and can end before that point.
    const expected = Math.min(before.left, after.end)
    expect(Math.abs(after.left - expected)).toBeLessThan(2)
  })
})

test('needs a text', async ({ page, request }) => {
  await createSection(request, 1, { heading: 'Setup' })
  await page.goto('/games/1/house-rules/new')
  await sectionChoiceChip(page, 'Setup').click()
  await expect(page.getByText('Write your rule first.')).toBeHidden()

  await saveButton(page).click()

  await expect(page.getByText('Write your rule first.')).toBeVisible()
  await expect(ruleField(page)).toBeFocused()
  await expect(ruleField(page)).toHaveAccessibleDescription('Write your rule first.')
  await expect(ruleField(page)).toHaveCSS('box-shadow', ERROR_RING)
  expect((await readGame(request, 1))?.houseRules).toEqual([])

  await page.keyboard.type('No snacks.')
  await expect(page.getByText('Write your rule first.')).toBeHidden()
  await saveButton(page).click()
  await expect(houseRuleTexts(page)).toHaveText(['No snacks.'])
})

test('writes in the same colours as a Section, for a new House rule and an existing one', async ({ page, request }) => {
  await createSection(request, 1, { heading: 'Setup', text: 'Deal *five* cards.' })
  await createHouseRule(request, 1, { text: 'Deal *six* cards.' })
  await page.goto('/games/1/condensed-rules/1')
  const sectionColors = await textColors(textField(page))

  await page.goto('/games/1/house-rules/1')
  expect(await textColors(ruleField(page))).toEqual(sectionColors)

  await page.goto('/games/1/house-rules/new')
  await expect(ruleField(page)).toBeFocused()
  await formattingButton(page, 'Italic').click()
  await page.keyboard.type('No snacks.')
  expect(await textColors(ruleField(page))).toEqual(sectionColors)
})

test('says so when the House rule doesn\'t exist', async ({ page }) => {
  await page.goto('/games/1/house-rules/99')

  await expect(page.getByRole('heading', { name: 'House rule not found' })).toBeVisible()
})

test.describe('while the keyboard is open', () => {
  test('a summary replaces the Sections and Delete, until "Change" hides the keyboard', async ({ page, request }) => {
    const setup = await createSection(request, 1, { heading: 'Daelore setup' })
    await createHouseRule(request, 1, { text: 'Shuffle two cards.', sectionId: setup.id })
    await page.goto('/games/1/house-rules/1')
    await ruleField(page).click()
    await expect(sectionChoice(page)).toBeVisible()

    await openKeyboard(page, 300)

    await expect(writingSummary(page)).toContainText('For Daelore setup')
    await expect(sectionChoice(page)).toBeHidden()
    await expect(deleteButton(page)).toBeHidden()
    const change = page.getByRole('button', { name: 'Change' })
    await change.click()
    await expect(ruleField(page)).not.toBeFocused()
    await expect(writingSummary(page)).toBeHidden()
    await expect(deleteButton(page)).toBeVisible()

    await sectionChoiceChip(page, 'Whole game').click()
    await ruleField(page).click()
    await expect(writingSummary(page)).toContainText('For Whole game')
  })

  test('the summary shows the Expansion too, also without Sections', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    await createHouseRule(request, 1, { text: 'No snacks.', expansionId })
    await page.goto('/games/1/house-rules/1')
    await ruleField(page).click()
    await openKeyboard(page, 300)

    await expect(writingSummary(page)).toContainText('For Whole game')
    await expect(writingSummary(page).getByTestId('pill')).toHaveText('Undertow')
    await expect(expansionChoice(page)).toBeHidden()
    await page.getByRole('button', { name: 'Change' }).click()
    await expansionChip(page, 'Base game').click()
    await ruleField(page).click()
    await expect(writingSummary(page)).toContainText('For Whole game')
    await expect(writingSummary(page).getByTestId('pill')).toBeHidden()
  })

  test('a Game without Sections and Expansions has no summary', async ({ page, request }) => {
    await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1/house-rules/1')
    await ruleField(page).click()

    await openKeyboard(page, 300)

    await expect(deleteButton(page)).toBeHidden()
    await expect(writingSummary(page)).toBeHidden()
    await hideKeyboardButton(page).click()
    await expect(deleteButton(page)).toBeVisible()
  })
})

test('keeps the text when saving fails, until trying again works', async ({ page }) => {
  await page.goto('/games/1/house-rules/new')
  await expect(ruleField(page)).toBeFocused()
  await page.keyboard.type('No snacks.')
  await failHouseRuleRequests(page)

  await saveButton(page).click()

  await expect(page.getByRole('alert')).toContainText('Couldn\'t save. Your text is still here.')
  await expect(ruleField(page)).toHaveText('No snacks.')
  await page.unrouteAll()
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(houseRuleTexts(page)).toHaveText(['No snacks.'])
})

test('asks before leaving with unsaved changes, also when only the Section changed', async ({ page, request }) => {
  await createSection(request, 1, { heading: 'Setup' })
  const houseRule = await createHouseRule(request, 1, { text: 'No snacks.' })
  await page.goto('/games/1/house-rules')
  await houseRuleTexts(page).click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page).toHaveURL('/games/1/house-rules')

  await houseRuleTexts(page).click()
  await sectionChoiceChip(page, 'Setup').click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(leaveQuestion(page)).toContainText('Your changes to this house rule will be lost.')
  await page.getByRole('button', { name: 'Keep editing' }).click()
  await expect(sectionChoiceChip(page, 'Setup')).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('button', { name: 'Discard changes' }).click()
  await expect(page).toHaveURL('/games/1/house-rules')
  expect((await readGame(request, 1))?.houseRules).toEqual([houseRule])
})

test.describe('deleting a House rule', () => {
  test.beforeEach(async ({ page, request }) => {
    await createHouseRule(request, 1, { text: 'Skip flavour text.' })
    await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1')
    await houseRulesCard(page).click()
    await page.getByRole('link', { name: 'No snacks.' }).click()
  })

  test('asks first, then leads back to the list without asking about changes', async ({ page, request }) => {
    await ruleField(page).click()
    await page.keyboard.type('Really. ')
    await askToDeleteHouseRule(page)
    await expect(deleteQuestion(page)).toContainText('This can\'t be undone.')
    expect((await readGame(request, 1))?.houseRules).toHaveLength(2)

    await confirmDeletingHouseRule(page)

    await expect(page).toHaveURL('/games/1/house-rules')
    await expect(leaveQuestion(page)).toBeHidden()
    await expect(houseRuleTexts(page)).toHaveText(['Skip flavour text.'])
    expect((await readGame(request, 1))?.houseRules).toHaveLength(1)
    await page.goBack()
    await expect(page).toHaveURL('/games/1')
  })

  for (const [description, close] of [CANCEL_DELETING, ...WAYS_TO_CLOSE_SHEET]) {
    test(`keeps it, and what was typed, when closed with ${description}`, async ({ page, request }) => {
      await ruleField(page).click()
      await ruleField(page).selectText()
      await page.keyboard.type('Snacks!')
      await askToDeleteHouseRule(page)
      await close(page)

      await expect(deleteQuestion(page)).toBeHidden()
      await expect(ruleField(page)).toHaveText('Snacks!')
      expect((await readGame(request, 1))?.houseRules).toHaveLength(2)
    })
  }

  test('shows an error when it fails, until trying again works', async ({ page, request }) => {
    await failHouseRuleRequests(page)
    await askToDeleteHouseRule(page)
    await confirmDeletingHouseRule(page)

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t delete it. Try again.')
    await expect(deleteQuestion(page)).toBeVisible()
    expect((await readGame(request, 1))?.houseRules).toHaveLength(2)

    await page.unrouteAll()
    await confirmDeletingHouseRule(page)
    await expect(page).toHaveURL('/games/1/house-rules')
    await expect(houseRuleTexts(page)).toHaveText(['Skip flavour text.'])
  })

  test('leads to the list too when the edit screen was opened directly, and to the empty screen after the last', async ({ page, request }) => {
    await request.delete('/api/games/1/house-rules/1')
    await page.goto('/games/1/house-rules/2')

    await askToDeleteHouseRule(page)
    await confirmDeletingHouseRule(page)

    await expect(page).toHaveURL('/games/1/house-rules')
    await expect(page.getByRole('heading', { name: 'No house rules yet' })).toBeVisible()
  })
})

test.describe('switching a House rule', () => {
  test.beforeEach(async ({ request }) => {
    await createHouseRule(request, 1, { text: 'Skip **flavour** text.' })
    await createHouseRule(request, 1, { text: 'No snacks.' })
  })

  test('off and on again, staying in its place and that way after reloading', async ({ page }) => {
    const card = houseRuleCard(page, 'Skip flavour text.')
    const toggle = houseRuleSwitch(page, 'Skip flavour text.')
    await page.goto('/games/1/house-rules')
    await expect(toggle).toBeChecked()
    await expect(card).not.toContainText('Off · not used')

    await toggle.click()
    await expect(page.getByText('2 rules · 1 applies right now', { exact: true })).toBeVisible()
    await page.reload()

    await expect(toggle).not.toBeChecked()
    await expect(card).toContainText('Off · not used')
    await expect(houseRuleTexts(page).first()).toHaveCSS('text-decoration-line', 'line-through')
    await expect(houseRuleTexts(page).last()).toHaveCSS('text-decoration-line', 'none')
    await expect(houseRuleTexts(page)).toHaveText(['Skip flavour text.', 'No snacks.'])

    await toggle.click()
    await expect(page.getByText('2 rules · 2 apply right now', { exact: true })).toBeVisible()
    await page.reload()
    await expect(toggle).toBeChecked()
    await expect(card).not.toContainText('Off · not used')
  })

  test('says so when none apply, in the list and on the Game page', async ({ page, request }) => {
    await switchHouseRuleOff(request, 1, 1)
    await page.goto('/games/1/house-rules')

    await houseRuleSwitch(page, 'No snacks.').click()

    await expect(page.getByText('2 rules · none apply right now', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Back' }).click()
    await expect(houseRulesCard(page)).toContainText('None apply right now')
  })

  test('goes back with an error when it can\'t be saved', async ({ page }) => {
    await page.goto('/games/1/house-rules')
    await failHouseRuleRequests(page)
    const answer = await holdRequests(page, '/api/games/*/house-rules/*')

    await houseRuleSwitch(page, 'No snacks.').click()
    await expect(houseRuleSwitch(page, 'No snacks.')).not.toBeChecked()
    await expect(houseRuleCard(page, 'No snacks.')).toContainText('Off · not used')
    answer()

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t save the switch for a house rule. Try again.')
    await expect(houseRuleSwitch(page, 'No snacks.')).toBeChecked()
    await expect(houseRuleCard(page, 'No snacks.')).not.toContainText('Off · not used')
  })

  test('shows the error too when it fails after going back', async ({ page }) => {
    await page.goto('/games/1')
    await houseRulesCard(page).click()
    await failHouseRuleRequests(page)
    const answer = await holdRequests(page, '/api/games/*/house-rules/*')
    await houseRuleSwitch(page, 'No snacks.').click()
    await page.getByRole('button', { name: 'Back' }).click()
    await expect(page.getByRole('heading', { name: 'Expansions owned' })).toBeVisible()
    answer()

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t save the switch for a house rule. Try again.')
    await houseRulesCard(page).click()
    await expect(houseRuleSwitch(page, 'No snacks.')).toBeChecked()
  })

  test('off keeps it off when it\'s edited, on a screen without the switch', async ({ page, request }) => {
    await switchHouseRuleOff(request, 1, 2)
    await page.goto('/games/1/house-rules')
    await houseRuleCard(page, 'No snacks.').click()
    await expect(ruleField(page)).toHaveText('No snacks.')
    await expect(page.getByRole('switch')).toHaveCount(0)

    await ruleField(page).click()
    await ruleField(page).selectText()
    await page.keyboard.type('Snacks!')
    await saveButton(page).click()

    await expect(houseRuleSwitch(page, 'Snacks!')).not.toBeChecked()
    await expect(houseRuleCard(page, 'Snacks!')).toContainText('Off · not used')
  })
})

test.describe('a House rule\'s Expansion', () => {
  test('is left out for a Game without Expansions', async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Setup' })
    await page.goto('/games/1/house-rules/new')

    await expect(sectionChoice(page)).toBeVisible()
    await expect(expansionChoice(page)).toBeHidden()
  })

  test('can be chosen, changed and taken off again, and is on the card', async ({ page, request }) => {
    await createExpansion(request, 1, '40 Days in Daelore')
    await createExpansion(request, 1, 'Undertow')
    await page.goto('/games/1/house-rules/new')
    await expect(expansionChoice(page).getByRole('button')).toHaveText(['Base game', '40 Days in Daelore', 'Undertow'])
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')
    await expect(ruleField(page)).toBeFocused()
    await page.keyboard.type('No snacks.')

    const card = houseRuleCard(page, 'No snacks.')
    for (const name of ['40 Days in Daelore', 'Undertow']) {
      await expansionChip(page, name).click()
      await expect(filledInLine(page)).toBeHidden()
      await saveButton(page).click()
      await expect(card.getByTestId('pill')).toHaveText(name)
      await page.reload()
      await expect(card.getByTestId('pill')).toHaveText(name)
      await card.click()
      await expect(expansionChip(page, name)).toHaveAttribute('aria-pressed', 'true')
    }

    await expansionChip(page, 'Base game').click()
    await saveButton(page).click()
    await expect(page).toHaveURL('/games/1/house-rules')
    await expect(card).toBeVisible()
    await expect(card.getByTestId('pill')).toBeHidden()
    expect((await readGame(request, 1))?.houseRules).toMatchObject([
      { expansionId: null },
    ])
  })

  test('is filled in from each chosen Section, until you choose one yourself', async ({ page, request }) => {
    const daelore = await createExpansion(request, 1, '40 Days in Daelore')
    const undertow = await createExpansion(request, 1, 'Undertow')
    await createSection(request, 1, { heading: 'Setup' })
    await createSection(request, 1, { heading: 'Daelore setup', expansionId: daelore.id })
    await createSection(request, 1, { heading: 'Reef encounters', expansionId: undertow.id })
    await page.goto('/games/1/house-rules/new')
    await expect(filledInLine(page)).toBeHidden()

    await sectionChoiceChip(page, 'Daelore setup').click()
    await expect(expansionChip(page, '40 Days in Daelore')).toHaveAttribute('aria-pressed', 'true')
    await expect(filledInLine(page)).toBeVisible()
    await sectionChoiceChip(page, 'Reef encounters').click()
    await expect(expansionChip(page, 'Undertow')).toHaveAttribute('aria-pressed', 'true')
    await expect(filledInLine(page)).toBeVisible()
    for (const name of ['Setup', 'Whole game']) {
      await sectionChoiceChip(page, 'Reef encounters').click()
      await sectionChoiceChip(page, name).click()
      await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')
      await expect(filledInLine(page)).toBeHidden()
    }

    await sectionChoiceChip(page, 'Reef encounters').click()
    await expansionChip(page, '40 Days in Daelore').click()
    await expect(filledInLine(page)).toBeHidden()
    await sectionChoiceChip(page, 'Setup').click()
    await expect(expansionChip(page, '40 Days in Daelore')).toHaveAttribute('aria-pressed', 'true')
    await expect(filledInLine(page)).toBeHidden()
  })

  test('counts as chosen when you tap the one that\'s already chosen', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    await createSection(request, 1, { heading: 'Reef encounters', expansionId })
    await page.goto('/games/1/house-rules/new')

    await expansionChip(page, 'Base game').click()
    await sectionChoiceChip(page, 'Reef encounters').click()

    await expect(sectionChoiceChip(page, 'Reef encounters')).toHaveAttribute('aria-pressed', 'true')
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')
  })

  test('stays as saved when the edit screen opens, until you choose another Section', async ({ page, request }) => {
    const daelore = await createExpansion(request, 1, '40 Days in Daelore')
    const undertow = await createExpansion(request, 1, 'Undertow')
    await createSection(request, 1, { heading: 'Daelore setup', expansionId: daelore.id })
    const reef = await createSection(request, 1, { heading: 'Reef encounters', expansionId: undertow.id })
    await createHouseRule(request, 1, { text: 'No snacks.', sectionId: reef.id, expansionId: daelore.id })
    await page.goto('/games/1/house-rules')
    await houseRuleCard(page, 'No snacks.').click()

    await sectionChoiceChip(page, 'Reef encounters').click()
    await expect(expansionChip(page, '40 Days in Daelore')).toHaveAttribute('aria-pressed', 'true')
    await expect(filledInLine(page)).toBeHidden()
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page).toHaveURL('/games/1/house-rules')

    await houseRuleCard(page, 'No snacks.').click()
    await sectionChoiceChip(page, 'Whole game').click()
    await expect(expansionChip(page, '40 Days in Daelore')).toHaveAttribute('aria-pressed', 'true')
    await sectionChoiceChip(page, 'Reef encounters').click()
    await expect(expansionChip(page, 'Undertow')).toHaveAttribute('aria-pressed', 'true')
    await expect(filledInLine(page)).toBeVisible()
  })

  test('scrolls into view when it\'s filled in', async ({ page, request }) => {
    for (const name of ['40 Days in Daelore', 'Splice and Dice', 'Age of Tyranny'])
      await createExpansion(request, 1, name)
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    await createSection(request, 1, { heading: 'Reef', expansionId })
    await page.goto('/games/1/house-rules/new')
    await expect(expansionChip(page, 'Undertow')).not.toBeInViewport()

    await sectionChoiceChip(page, 'Reef').click()

    await expect(expansionChip(page, 'Undertow')).toBeInViewport({ ratio: 0.99 })
  })

  test('is taken off when it was deleted elsewhere, so the rest can still be saved', async ({ page, request }) => {
    const { id } = await createExpansion(request, 1, 'Undertow')
    await createExpansion(request, 1, '40 Days in Daelore')
    await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1/house-rules/1')
    await expansionChip(page, 'Undertow').click()
    await deleteExpansion(request, 1, id)

    await saveButton(page).click()
    await expect(page.getByRole('alert')).toContainText('Couldn\'t save.')
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')
    await expansionChip(page, '40 Days in Daelore').click()
    await page.getByRole('button', { name: 'Try again' }).click()

    await expect(houseRuleCard(page, 'No snacks.').getByTestId('pill')).toHaveText('40 Days in Daelore')
  })

  test('that was filled in goes back to "Base game" when its Section was deleted elsewhere', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    const reef = await createSection(request, 1, { heading: 'Reef encounters', expansionId })
    await createSection(request, 1, { heading: 'Setup' })
    await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1/house-rules/1')
    await sectionChoiceChip(page, 'Reef encounters').click()
    await expect(filledInLine(page)).toBeVisible()
    await request.delete(`/api/games/1/sections/${reef.id}`)

    await saveButton(page).click()

    await expect(sectionChoiceChip(page, 'Whole game')).toHaveAttribute('aria-pressed', 'true')
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')
    await expect(filledInLine(page)).toBeHidden()
  })

  test('stays when its Section was deleted elsewhere, if you chose it yourself', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    const reef = await createSection(request, 1, { heading: 'Reef encounters', expansionId })
    await createSection(request, 1, { heading: 'Setup' })
    await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1/house-rules/1')
    await sectionChoiceChip(page, 'Reef encounters').click()
    await expansionChip(page, 'Undertow').click()
    await request.delete(`/api/games/1/sections/${reef.id}`)

    await saveButton(page).click()

    await expect(sectionChoiceChip(page, 'Whole game')).toHaveAttribute('aria-pressed', 'true')
    await expect(expansionChip(page, 'Undertow')).toHaveAttribute('aria-pressed', 'true')
  })

  test('stays when its Section was deleted elsewhere, if it was already saved', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    const reef = await createSection(request, 1, { heading: 'Reef encounters', expansionId })
    await createSection(request, 1, { heading: 'Setup' })
    await createHouseRule(request, 1, { text: 'No snacks.', sectionId: reef.id, expansionId })
    await page.goto('/games/1/house-rules/1')
    await expect(sectionChoiceChip(page, 'Reef encounters')).toHaveAttribute('aria-pressed', 'true')
    await request.delete(`/api/games/1/sections/${reef.id}`)

    await saveButton(page).click()

    await expect(sectionChoiceChip(page, 'Whole game')).toHaveAttribute('aria-pressed', 'true')
    await expect(expansionChip(page, 'Undertow')).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('a hidden House rule', () => {
  test('says which Expansions are off, on its card and on its edit screen', async ({ page, request }) => {
    const undertow = await createExpansion(request, 1, 'Undertow')
    const daelore = await createExpansion(request, 1, '40 Days in Daelore')
    const extras = await createExpansion(request, 1, 'Extras')
    const setup = await createSection(request, 1, { heading: 'Daelore setup', expansionId: daelore.id })
    await createHouseRule(request, 1, { text: 'Own.', expansionId: undertow.id })
    await createHouseRule(request, 1, { text: 'Section.', sectionId: setup.id })
    await createHouseRule(request, 1, { text: 'Both.', sectionId: setup.id, expansionId: undertow.id })
    await createHouseRule(request, 1, { text: 'Same.', sectionId: setup.id, expansionId: daelore.id })
    await createHouseRule(request, 1, { text: 'One of two.', sectionId: setup.id, expansionId: extras.id })
    await createHouseRule(request, 1, { text: 'Applies.', expansionId: extras.id })
    await switchExpansionOff(request, 1, undertow.id)
    await switchExpansionOff(request, 1, daelore.id)
    await page.goto('/games/1/house-rules')

    await expect(page.getByText('6 rules · 1 applies right now', { exact: true })).toBeVisible()
    await expect(houseRuleCard(page, 'Applies.')).not.toContainText('Hidden')
    await expect(houseRuleCard(page, 'Applies.')).not.toHaveCSS('border-style', 'dashed')
    await expect(houseRuleSwitch(page, 'Applies.')).toHaveCSS('background-color', YOURS_COLOR)
    for (const [text, reason] of [
      ['Own.', 'Undertow is off'],
      ['Section.', '40 Days in Daelore is off'],
      ['Both.', 'Undertow and 40 Days in Daelore are off'],
      ['Same.', '40 Days in Daelore is off'],
      ['One of two.', '40 Days in Daelore is off'],
    ] as const) {
      await expect(houseRuleCard(page, text)).toContainText(`Hidden · ${reason}`)
      await expect(houseRuleCard(page, text)).toHaveCSS('border-style', 'dashed')
      await expect(houseRuleSwitch(page, text)).toHaveCSS('border-color', YOURS_COLOR)
      await expect(houseRuleSwitch(page, text)).toHaveCSS('background-color', TRANSPARENT)
      await expect(houseRuleSwitch(page, text)).toBeChecked()
      await houseRuleCard(page, text).click()
      await expect(expansionChoice(page).getByRole('status')).toHaveText(`${reason}, so this rule is hidden for now.`)
      await page.getByRole('button', { name: 'Cancel' }).click()
    }

    await page.goto('/games/1')
    await expect(houseRulesCard(page)).toContainText('1 applies right now')
  })

  test('only looks off when it\'s switched off too', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    await createHouseRule(request, 1, { text: 'No snacks.', expansionId })
    const { id: switchedOffId } = await createHouseRule(request, 1, { text: 'Switched off.' })
    await switchHouseRuleOff(request, 1, switchedOffId)
    await switchExpansionOff(request, 1, expansionId)
    await page.goto('/games/1/house-rules')
    const card = houseRuleCard(page, 'No snacks.')
    const toggle = houseRuleSwitch(page, 'No snacks.')
    await expect(card).toContainText('Hidden · Undertow is off')
    const offColor = await settledBackground(houseRuleSwitch(page, 'Switched off.'))
    const answer = await holdRequests(page, '/api/games/*/house-rules/*')

    await toggle.click()

    await expect(toggle).not.toBeChecked()
    await expect(toggle).toHaveCSS('border-color', TRANSPARENT)
    await expect(toggle).toHaveCSS('background-color', offColor)
    answer()
    await expect(card).toContainText('Off · not used')
    await expect(card).not.toContainText('Hidden')
    await expect(card).not.toHaveCSS('border-style', 'dashed')
  })

  test('has a gap around the thumb of its switch, until it\'s switched off', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    await createHouseRule(request, 1, { text: 'No snacks.', expansionId })
    await createHouseRule(request, 1, { text: 'Applies.' })
    await switchExpansionOff(request, 1, expansionId)
    await page.goto('/games/1/house-rules')
    const thumb = houseRuleSwitchThumb(page, 'No snacks.')

    await expect(thumb).toHaveCSS('border', `1px solid ${TRANSPARENT}`)
    await expect(thumb).toHaveCSS('background-clip', 'padding-box')
    await expect(houseRuleSwitchThumb(page, 'Applies.')).toHaveCSS('border-width', '0px')

    await houseRuleSwitch(page, 'No snacks.').click()

    await expect(thumb).toHaveCSS('border-width', '0px')
  })

  test('is announced on the edit screen as soon as a choice hides it, instead of the "Filled in" line', async ({ page, request }) => {
    const undertow = await createExpansion(request, 1, 'Undertow')
    await createSection(request, 1, { heading: 'Setup' })
    await createSection(request, 1, { heading: 'Reef encounters', expansionId: undertow.id })
    await switchExpansionOff(request, 1, undertow.id)
    await page.goto('/games/1/house-rules/new')
    const status = expansionChoice(page).getByRole('status')
    await expect(status).toBeEmpty()

    await sectionChoiceChip(page, 'Reef encounters').click()
    await expect(status).toHaveText('Undertow is off, so this rule is hidden for now.')
    await expansionChip(page, 'Base game').click()
    await expect(status).toHaveText('Undertow is off, so this rule is hidden for now.')
    await sectionChoiceChip(page, 'Setup').click()
    await expect(status).toBeEmpty()
  })

  test('hides and comes back along with its Expansion', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    await createHouseRule(request, 1, { text: 'No snacks.', expansionId })
    await page.goto('/games/1')
    await expect(houseRulesCard(page)).toContainText('1 applies right now')

    await expansionSwitch(page, 'Undertow').click()
    await expect(houseRulesCard(page)).toContainText('None apply right now')
    await houseRulesCard(page).click()
    await expect(houseRuleCard(page, 'No snacks.')).toContainText('Hidden · Undertow is off')
    await expect(houseRuleSwitch(page, 'No snacks.')).toHaveCSS('border-color', YOURS_COLOR)
    await page.getByRole('button', { name: 'Back' }).click()
    await expansionSwitch(page, 'Undertow').click()

    await expect(houseRulesCard(page)).toContainText('1 applies right now')
    await houseRulesCard(page).click()
    await expect(houseRuleSwitch(page, 'No snacks.')).toHaveCSS('background-color', YOURS_COLOR)
    await expect(houseRuleSwitch(page, 'No snacks.')).toHaveCSS('border-color', TRANSPARENT)
  })
})

test('keeps a House rule for the whole game when its Section is deleted', async ({ page, request }) => {
  const setup = await createSection(request, 1, { heading: 'Setup' })
  await createHouseRule(request, 1, { text: 'No snacks.', sectionId: setup.id })
  await page.goto('/games/1/house-rules')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Setup'])
  await page.getByRole('button', { name: 'Back' }).click()
  await page.getByRole('link', { name: 'Condensed rules' }).click()
  await page.getByRole('link', { name: 'Arrange sections' }).click()
  await page.getByRole('button', { name: 'Delete Setup' }).click()
  // Only the cached Games can show it while the refetch waits.
  const answer = await holdRequests(page, '/api/games')
  await confirmDeletingSection(page)
  await expect(page.getByRole('button', { name: 'Start with sections' })).toBeVisible()
  await page.getByRole('button', { name: 'Back' }).click()
  await houseRulesCard(page).click()

  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Whole game'])
  await expect(houseRuleTexts(page)).toHaveText(['No snacks.'])
  answer()
})

test('keeps a House rule for the whole game when its Section goes along with an Expansion', async ({ page, request }) => {
  const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
  const reef = await createSection(request, 1, { heading: 'Reef encounters', expansionId })
  await createHouseRule(request, 1, { text: 'Skip the tide track.', sectionId: reef.id })
  await page.goto('/games/1')
  await openQuickActions(page, 'Undertow')
  await page.getByRole('button', { name: 'Delete expansion' }).click()
  // Only the cached Games can show it while the refetch waits.
  const answer = await holdRequests(page, '/api/games')
  await page.getByRole('button', { name: 'Delete expansion' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await houseRulesCard(page).click()

  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Whole game'])
  answer()
})

test('can still be saved, for the whole game, when its Section was deleted elsewhere', async ({ page, request }) => {
  const setup = await createSection(request, 1, { heading: 'Setup' })
  await createSection(request, 1, { heading: 'End' })
  await createHouseRule(request, 1, { text: 'No snacks.', sectionId: setup.id })
  await page.goto('/games/1/house-rules/1')
  await ruleField(page).click()
  await ruleField(page).selectText()
  await page.keyboard.type('Snacks!')
  await request.delete(`/api/games/1/sections/${setup.id}`)

  await saveButton(page).click()
  await expect(page.getByRole('alert')).toContainText('Couldn\'t save. Your text is still here.')
  await expect(sectionChoice(page).getByRole('button')).toHaveText(['Whole game', 'End'])
  await expect(sectionChoiceChip(page, 'Whole game')).toHaveAttribute('aria-pressed', 'true')
  await expect(ruleField(page)).toHaveText('Snacks!')
  await page.getByRole('button', { name: 'Try again' }).click()

  await expect(houseRuleTexts(page)).toHaveText(['Snacks!'])
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Whole game'])
})

test.describe('when the House rule was changed elsewhere', () => {
  test('keeps the newer text when only the Expansion was changed', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    const houseRule = await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1/house-rules/1')
    await expansionChip(page, 'Undertow').click()
    await changeHouseRule(request, 1, { ...houseRule, text: 'Only dry snacks.' })
    await returnToTab(page)

    await expect(ruleField(page)).toHaveText('Only dry snacks.')
    await expect(expansionChip(page, 'Undertow')).toHaveAttribute('aria-pressed', 'true')
    await saveButton(page).click()

    await expect(houseRuleTexts(page)).toHaveText(['Only dry snacks.'])
    expect((await readGame(request, 1))?.houseRules).toEqual([
      { ...houseRule, text: 'Only dry snacks.', expansionId },
    ])
  })

  test('keeps the text you typed, and takes over the newer Section and Expansion', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    const setup = await createSection(request, 1, { heading: 'Setup' })
    const houseRule = await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1/house-rules/1')
    await ruleField(page).click()
    await ruleField(page).selectText()
    await page.keyboard.type('Snacks!')
    await changeHouseRule(request, 1, {
      ...houseRule,
      text: 'Only dry snacks.',
      sectionId: setup.id,
      expansionId,
    })
    await returnToTab(page)

    await expect(sectionChoiceChip(page, 'Setup')).toHaveAttribute('aria-pressed', 'true')
    await expect(expansionChip(page, 'Undertow')).toHaveAttribute('aria-pressed', 'true')
    await expect(filledInLine(page)).toBeHidden()
    await expect(ruleField(page)).toHaveText('Snacks!')
    await saveButton(page).click()

    await expect(houseRuleTexts(page)).toHaveText(['Snacks!'])
    expect((await readGame(request, 1))?.houseRules).toEqual([
      {
        ...houseRule,
        text: 'Snacks!',
        sectionId: setup.id,
        expansionId,
      },
    ])
  })

  test('doesn\'t ask before leaving when nothing was changed here', async ({ page, request }) => {
    const houseRule = await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1/house-rules')
    await houseRuleCard(page, 'No snacks.').click()
    await expect(ruleField(page)).toHaveText('No snacks.')
    await changeHouseRule(request, 1, { ...houseRule, text: 'Only dry snacks.' })
    await returnToTab(page)
    await expect(ruleField(page)).toHaveText('Only dry snacks.')

    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(page).toHaveURL('/games/1/house-rules')
  })

  test('doesn\'t ask before leaving when its Section and Expansion were deleted', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    await createExpansion(request, 1, '40 Days in Daelore')
    const reef = await createSection(request, 1, { heading: 'Reef encounters', expansionId })
    await createSection(request, 1, { heading: 'Setup' })
    await createHouseRule(request, 1, { text: 'No snacks.', sectionId: reef.id, expansionId })
    await page.goto('/games/1/house-rules/1')
    await expect(expansionChip(page, 'Undertow')).toHaveAttribute('aria-pressed', 'true')
    await deleteExpansion(request, 1, expansionId)
    await returnToTab(page)
    await expect(sectionChoiceChip(page, 'Whole game')).toHaveAttribute('aria-pressed', 'true')
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')

    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(page).toHaveURL('/games/1/house-rules')
  })

  test('stays open with your text when it was deleted', async ({ page, request }) => {
    await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1/house-rules/1')
    await ruleField(page).click()
    await ruleField(page).selectText()
    await page.keyboard.type('Snacks!')
    await request.delete('/api/games/1/house-rules/1')
    await returnToTab(page)

    await saveButton(page).click()

    await expect(page.getByRole('alert')).toContainText('Couldn\'t save. Your text is still here.')
    await expect(ruleField(page)).toHaveText('Snacks!')
  })

  test('takes over the newer Expansion when choosing a Section left it the same', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
    await createSection(request, 1, { heading: 'Setup' })
    const houseRule = await createHouseRule(request, 1, { text: 'No snacks.' })
    await page.goto('/games/1/house-rules/1')
    await sectionChoiceChip(page, 'Setup').click()
    await changeHouseRule(request, 1, { ...houseRule, expansionId })
    await returnToTab(page)

    await expect(expansionChip(page, 'Undertow')).toHaveAttribute('aria-pressed', 'true')
    await expect(sectionChoiceChip(page, 'Setup')).toHaveAttribute('aria-pressed', 'true')
    await expect(filledInLine(page)).toBeHidden()
    await sectionChoiceChip(page, 'Whole game').click()
    await expect(expansionChip(page, 'Undertow')).toHaveAttribute('aria-pressed', 'true')
  })
})

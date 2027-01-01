import { arrangedHeadings, askToDeleteSection, confirmDeletingSection, deleteQuestion, sectionContents } from './utils/arrange-sections'
import { sidewaysScroll } from './utils/column'
import { createSection, sectionChips } from './utils/condensed-rules'
import { createExpansion, expansionSwitch, switchExpansionOff } from './utils/expansions'
import { holdRequests } from './utils/hold-requests'
import { createHouseRule, houseRulesCard, houseRulesUnder, houseRuleSwitch, notedHouseRule, switchHouseRuleOff, wholeGameHouseRules } from './utils/house-rules'
import { UNBROKEN_NAME } from './utils/labelled-headings'
import { askToDeleteOpenSection, shownText } from './utils/section-editor'
import { expect, test } from './utils/test'

test.use({
  library: ['Too Many Bones'],
})

test('shows House rules at the top and below their Section, until they\'re switched off', async ({ page, request }) => {
  const setup = await createSection(request, 1, { heading: 'Setup', text: 'Pick a Tyrant.' })
  await createHouseRule(request, 1, { text: 'New players pick **first**.', sectionId: setup.id })
  await createHouseRule(request, 1, { text: 'No snacks.' })
  const card = page.getByRole('link', { name: 'Condensed rules' })
  await page.goto('/games/1')
  await expect(card).toContainText('1 section · 2 house rules inside')

  await card.click()
  await expect(page.getByText('1 section · 2 house rules', { exact: true })).toBeVisible()
  await expect(wholeGameHouseRules(page)).toHaveText(['No snacks.'])
  await expect(houseRulesUnder(page, 'Setup')).toHaveText(['New players pick first.'])
  expect(await shownText(houseRulesUnder(page, 'Setup'))).toBe('<p>New players pick <strong>first</strong>.</p>')
  const top = (await wholeGameHouseRules(page).boundingBox())!
  const heading = (await page.getByRole('heading', { name: 'Setup' }).boundingBox())!
  const text = (await page.getByTestId('section-text').boundingBox())!
  const anchored = (await houseRulesUnder(page, 'Setup').boundingBox())!
  expect(top.y + top.height).toBeLessThan(heading.y)
  expect(text.y + text.height).toBeLessThan(anchored.y)

  await page.getByRole('button', { name: 'Back' }).click()
  await houseRulesCard(page).click()
  await houseRuleSwitch(page, 'New players pick first.').click()
  await expect(page.getByText('2 rules · 1 applies right now', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(card).toContainText('1 section · 1 house rule inside')
  await card.click()
  await expect(wholeGameHouseRules(page)).toHaveText(['No snacks.'])
  await expect(houseRulesUnder(page, 'Setup')).toHaveCount(0)
})

test('hides a House rule along with its Expansion, and brings it back', async ({ page, request }) => {
  const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
  const setup = await createSection(request, 1, { heading: 'Setup' })
  await createHouseRule(request, 1, { text: 'Skip the tide track.', sectionId: setup.id, expansionId })
  const card = page.getByRole('link', { name: 'Condensed rules' })
  await page.goto('/games/1')

  await expansionSwitch(page, 'Undertow').click()
  await expect(card).not.toContainText('house rule')
  await card.click()
  await expect(sectionChips(page)).toHaveText(['Setup'])
  await expect(houseRulesUnder(page, 'Setup')).toHaveCount(0)

  await page.getByRole('button', { name: 'Back' }).click()
  await expansionSwitch(page, 'Undertow').click()
  await expect(card).toContainText('1 house rule inside')
  await card.click()
  await expect(houseRulesUnder(page, 'Setup')).toHaveText(['Skip the tide track.'])
})

test('labels a House rule with its Expansion, at the top and below a Section of the base game', async ({ page, request }) => {
  const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
  const setup = await createSection(request, 1, { heading: 'Setup' })
  const reef = await createSection(request, 1, { heading: 'Reef encounters', expansionId })
  await createHouseRule(request, 1, { text: 'No snacks.' })
  await createHouseRule(request, 1, { text: 'Start at high tide.', expansionId })
  await createHouseRule(request, 1, { text: 'Skip the tide track.', sectionId: setup.id, expansionId })
  await createHouseRule(request, 1, { text: 'Draw two.', sectionId: reef.id, expansionId })

  await page.goto('/games/1/condensed-rules')

  await expect(notedHouseRule(page, 'Start at high tide.').getByTestId('pill')).toHaveText('Undertow')
  await expect(notedHouseRule(page, 'Skip the tide track.').getByTestId('pill')).toHaveText('Undertow')
  await expect(notedHouseRule(page, 'No snacks.')).toBeVisible()
  await expect(notedHouseRule(page, 'No snacks.').getByTestId('pill')).toHaveCount(0)
  await expect(notedHouseRule(page, 'Draw two.')).toBeVisible()
  await expect(notedHouseRule(page, 'Draw two.').getByTestId('pill')).toHaveCount(0)
})

test('doesn\'t scroll sideways for a House rule of an Expansion with one very long word as its name', async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  const { id: expansionId } = await createExpansion(request, 1, UNBROKEN_NAME)
  const setup = await createSection(request, 1, { heading: 'Setup' })
  await createHouseRule(request, 1, { text: 'Start at high tide.', expansionId })
  await createHouseRule(request, 1, { text: 'Skip the tide track.', sectionId: setup.id, expansionId })

  await page.goto('/games/1/condensed-rules')

  for (const text of ['Start at high tide.', 'Skip the tide track.']) {
    const houseRule = notedHouseRule(page, text)
    await expect(houseRule.getByTestId('pill')).toHaveText(UNBROKEN_NAME)
    const row = (await houseRule.boundingBox())!
    const label = (await houseRule.getByTestId('pill').boundingBox())!
    expect(label.width).toBeLessThanOrEqual(row.width)
  }
  expect(await sidewaysScroll(page)).toBe(0)
})

test('counts all House rules of each Section while arranging, also those that don\'t apply', async ({ page, request }) => {
  const { id: expansionId } = await createExpansion(request, 1, 'Undertow')
  const setup = await createSection(request, 1, { heading: 'Setup', text: 'Pick a Tyrant.' })
  const battle = await createSection(request, 1, { heading: 'Battle' })
  const reef = await createSection(request, 1, { heading: 'Reef encounters', expansionId })
  await createSection(request, 1, { heading: 'End', text: '- Rest' })
  await createHouseRule(request, 1, { text: 'New players pick first.', sectionId: setup.id })
  const switchedOff = await createHouseRule(request, 1, { text: 'Pick twice.', sectionId: setup.id })
  await switchHouseRuleOff(request, 1, switchedOff.id)
  await createHouseRule(request, 1, { text: 'Roll again.', sectionId: battle.id })
  await createHouseRule(request, 1, { text: 'Skip the tide track.', sectionId: reef.id })
  await createHouseRule(request, 1, { text: 'No snacks.' })
  await switchExpansionOff(request, 1, expansionId)

  await page.goto('/games/1/condensed-rules/arrange')

  await expect(sectionContents(page)).toHaveText([
    '1 paragraph · 2 house rules',
    'No text yet · 1 house rule',
    'Hidden · Undertow is off · 1 house rule',
    '1 bullet',
  ])
})

test.describe('deleting a Section with House rules', () => {
  test.beforeEach(async ({ page, request }) => {
    const setup = await createSection(request, 1, { heading: 'Setup' })
    const dice = await createSection(request, 1, { heading: 'Dice' })
    await createSection(request, 1, { heading: 'End' })
    await createHouseRule(request, 1, { text: 'New players pick first.', sectionId: setup.id })
    await createHouseRule(request, 1, { text: 'Roll again.', sectionId: dice.id })
    const switchedOff = await createHouseRule(request, 1, { text: 'Roll twice.', sectionId: dice.id })
    await switchHouseRuleOff(request, 1, switchedOff.id)
    await page.goto('/games/1/condensed-rules')
  })

  test('says on the arrange screen that they move to the top, and they do', async ({ page }) => {
    await expect(wholeGameHouseRules(page)).toHaveCount(0)
    await page.getByRole('link', { name: 'Arrange sections' }).click()
    await askToDeleteSection(page, 'End')
    await expect(deleteQuestion(page, 'End')).not.toContainText('house rule')
    await page.keyboard.press('Escape')
    await expect(deleteQuestion(page, 'End')).toBeHidden()

    await askToDeleteSection(page, 'Dice')
    await expect(deleteQuestion(page, 'Dice')).toContainText('Its 2 house rules aren\'t lost: they move to the whole-game house rules at the top. This can\'t be undone.')
    // Only the cached Games can show it while the refetch waits.
    const answer = await holdRequests(page, '/api/games')
    await confirmDeletingSection(page)
    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'End'])
    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(sectionChips(page)).toHaveText(['Setup', 'End'])
    await expect(wholeGameHouseRules(page)).toHaveText(['Roll again.'])
    await expect(houseRulesUnder(page, 'Setup')).toHaveText(['New players pick first.'])
    answer()
    await page.reload()
    await expect(wholeGameHouseRules(page)).toHaveText(['Roll again.'])
  })

  test('says so on the edit screen too, and moves them', async ({ page }) => {
    await page.getByRole('link', { name: 'Edit Setup' }).click()
    await askToDeleteOpenSection(page)
    await expect(deleteQuestion(page, 'Setup')).toContainText('Its 1 house rule isn\'t lost: it moves to the whole-game house rules at the top. This can\'t be undone.')
    await confirmDeletingSection(page)

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(wholeGameHouseRules(page)).toHaveText(['New players pick first.'])
  })
})

test('moves the House rules of the last Section to the top of the start screen', async ({ page, request }) => {
  const setup = await createSection(request, 1, { heading: 'Setup' })
  await createHouseRule(request, 1, { text: 'No snacks.', sectionId: setup.id })
  await page.goto('/games/1/condensed-rules')
  await page.getByRole('link', { name: 'Edit Setup' }).click()
  await askToDeleteOpenSection(page)
  await confirmDeletingSection(page)

  await expect(page.getByRole('button', { name: 'Start with sections' })).toBeVisible()
  await expect(wholeGameHouseRules(page)).toHaveText(['No snacks.'])
})

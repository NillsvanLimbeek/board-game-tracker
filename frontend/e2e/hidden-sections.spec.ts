import { createSection, expansionLabels, sectionChips } from './utils/condensed-rules'
import { createExpansion, expansionRow, expansionSwitch, failExpansionRequests, rowNames, switchExpansionOff } from './utils/expansions'
import { failRequests } from './utils/fail-requests'
import { holdRequests } from './utils/hold-requests'
import { expansionChip, expansionChoice, headingField, saveButton } from './utils/section-editor'
import { expect, test } from './utils/test'

test.use({
  library: ['Spirit Island'],
})

test('hides an Expansion\'s Sections while it\'s off, and brings them back in the same place', async ({ page, request }) => {
  const { id: expansionId } = await createExpansion(request, 1, 'Jagged Earth')
  await createSection(request, 1, { heading: 'Setup' })
  await createSection(request, 1, { heading: 'Events', expansionId })
  await createSection(request, 1, { heading: 'Scoring' })
  const card = page.getByRole('link', { name: 'Condensed rules' })
  await page.goto('/games/1')
  await expect(page.getByText('Off = hidden in rules')).toBeVisible()
  await expect(card).toContainText('3 sections')

  await expansionSwitch(page, 'Jagged Earth').click()
  await expect(card).toContainText('2 sections')
  await card.click()
  await expect(sectionChips(page)).toHaveText(['Setup', 'Scoring'])
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Setup', 'Scoring'])
  await expect(page.getByText('2 sections · 2 still empty')).toBeVisible()

  await page.getByRole('button', { name: 'Back' }).click()
  await expansionSwitch(page, 'Jagged Earth').click()
  await expect(card).toContainText('3 sections')
  await card.click()
  await expect(sectionChips(page)).toHaveText(['Setup', 'Events', 'Scoring'])
})

test('says that every Section is hidden once the last Expansion with any is switched off', async ({ page, request }) => {
  const { id: expansionId } = await createExpansion(request, 1, 'Jagged Earth')
  await createSection(request, 1, { heading: 'Events', expansionId })
  const card = page.getByRole('link', { name: 'Condensed rules' })
  await page.goto('/games/1')

  await expansionSwitch(page, 'Jagged Earth').click()
  await expect(card).toContainText('1 section · all hidden')
  await card.click()
  await expect(page.getByRole('heading', { name: 'Every section is from an expansion that\'s off' })).toBeVisible()
  await expansionSwitch(page, 'Jagged Earth').click()

  await expect(sectionChips(page)).toHaveText(['Events'])
})

test.describe('when every Section is hidden', () => {
  test.beforeEach(async ({ page, request }) => {
    const jaggedEarth = await createExpansion(request, 1, 'Jagged Earth')
    const branchAndClaw = await createExpansion(request, 1, 'Branch & Claw')
    await createSection(request, 1, { heading: 'Setup', expansionId: jaggedEarth.id })
    await createSection(request, 1, { heading: 'Tokens', expansionId: branchAndClaw.id })
    await createSection(request, 1, { heading: 'Events', expansionId: jaggedEarth.id })
    await switchExpansionOff(request, 1, jaggedEarth.id)
    await switchExpansionOff(request, 1, branchAndClaw.id)
    await page.goto('/games/1/condensed-rules')
  })

  test('lists the Expansions that are off, and shows the Sections of one switched on there', async ({ page }) => {
    await expect(page.getByText('3 sections · all hidden')).toBeVisible()
    await expect(rowNames(page)).toHaveText(['Jagged Earth', 'Branch & Claw'])
    await expect(expansionRow(page, 'Jagged Earth')).toContainText('2 sections · Setup, Events')

    await expansionSwitch(page, 'Jagged Earth').click()

    await expect(sectionChips(page)).toHaveText(['Setup', 'Events'])
    await page.reload()
    await expect(sectionChips(page)).toHaveText(['Setup', 'Events'])
  })

  test('puts the switch back with an error when it can\'t be saved', async ({ page }) => {
    await failExpansionRequests(page)

    await expansionSwitch(page, 'Jagged Earth').click()

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t save the switch for Jagged Earth. Try again.')
    await expect(expansionSwitch(page, 'Jagged Earth')).not.toBeChecked()
    await expect(page.getByText('3 sections · all hidden')).toBeVisible()
  })

  test('names the second Expansion switched on when only that one can\'t be saved, over the Sections of the first', async ({ page }) => {
    await failRequests(page, '/api/games/1/expansions/2')
    const answer = await holdRequests(page, '/api/games/1/expansions/*')

    await expansionSwitch(page, 'Jagged Earth').click()
    await expansionSwitch(page, 'Branch & Claw').click()
    await expect(expansionSwitch(page, 'Branch & Claw')).toBeChecked()
    answer()

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t save the switch for Branch & Claw. Try again.')
    await expect(sectionChips(page)).toHaveText(['Setup', 'Events'])
  })

  test('leads to writing a Section for the base game, which is then the only one shown', async ({ page }) => {
    await page.getByRole('link', { name: 'Add a base-game section' }).click()
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')
    await headingField(page).fill('Scoring')
    await saveButton(page).click()

    await expect(sectionChips(page)).toHaveText(['Scoring'])
    await expect(expansionLabels(page)).toHaveCount(0)
  })
})

test('says when the Expansion chosen for a Section is off, without switching it on', async ({ page, request }) => {
  const { id } = await createExpansion(request, 1, 'Jagged Earth')
  await createExpansion(request, 1, 'Horizons')
  await createSection(request, 1, { heading: 'Setup' })
  await switchExpansionOff(request, 1, id)
  await page.goto('/games/1/condensed-rules/new')
  await headingField(page).fill('Events')

  await expansionChip(page, 'Horizons').click()
  await expect(expansionChoice(page)).not.toContainText('is off')
  await expansionChip(page, 'Jagged Earth').click()
  await expect(expansionChoice(page).getByRole('status')).toHaveText('Jagged Earth is off, so this section is hidden for now.')
  await saveButton(page).click()

  await expect(sectionChips(page)).toHaveText(['Setup'])
  await page.goto('/games/1')
  await expect(expansionSwitch(page, 'Jagged Earth')).not.toBeChecked()
  await expect(expansionRow(page, 'Jagged Earth')).toContainText('+1 rule')
})

import { arrangedHeadings, arrangedRow, askToDeleteSection, CANCEL_DELETING, centerOf, confirmDeletingSection, deleteQuestion, doneButton, drag, editButton, failOrdering, liftedRow, numberedHeadings, recordOrderRequests, sectionContents, sectionHandle, swipeWithoutClick, touch } from './utils/arrange-sections'
import { pageScrollTop } from './utils/column'
import { createSection, scrollToSection, sectionChips, startCondensedRules } from './utils/condensed-rules'
import { createExpansion, expansionSwitch, switchExpansionOff } from './utils/expansions'
import { fontsLoaded } from './utils/fonts'
import { readGame } from './utils/games'
import { holdRequests } from './utils/hold-requests'
import { goBackTwice, WAYS_TO_CLOSE_SHEET } from './utils/quick-actions'
import { failSaving, headingField, leaveQuestion, saveButton } from './utils/section-editor'
import { expect, test } from './utils/test'

test.use({
  library: ['Wingspan'],
})

test.describe('with the arrow keys', () => {
  test('moves a Section, announces its new position, and saves the order on Done', async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'A turn', 'End'])
    const orderRequests = recordOrderRequests(page)
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Arrange sections' }).click()
    await expect(page.getByRole('heading', { name: 'Arrange', exact: true })).toBeVisible()
    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'A turn', 'End'])

    await sectionHandle(page, 'Setup').focus()
    await page.keyboard.press('ArrowDown')
    await expect(arrangedHeadings(page)).toHaveText(['A turn', 'Setup', 'End'])
    await expect(page.getByRole('status')).toHaveText('Setup moved to position 2 of 3')
    await expect(sectionHandle(page, 'Setup')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('status')).toHaveText('Setup moved to position 3 of 3')
    await sectionHandle(page, 'End').focus()
    await page.keyboard.press('ArrowUp')
    await expect(sectionHandle(page, 'End')).toBeFocused()
    await expect(arrangedHeadings(page)).toHaveText(['End', 'A turn', 'Setup'])
    expect(orderRequests).toHaveLength(0)

    await doneButton(page).click()

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(sectionChips(page)).toHaveText(['End', 'A turn', 'Setup'])
    expect(orderRequests).toHaveLength(1)
    await page.reload()
    await expect(sectionChips(page)).toHaveText(['End', 'A turn', 'Setup'])
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['End', 'A turn', 'Setup'])
  })
})

test('counts what\'s in the text of each Section', async ({ page, request }) => {
  const texts = [
    '',
    'Deal 5 cards.',
    '- One\n- Two\n\nFirst.\n\n1. Draw\n2. Play\n3. Discard\n\nLast.',
    '- One\n\n  More about one.\n\n- Two',
    '1. Draw\n   - From the deck\n   - From the tray\n     1. Refill it',
  ]
  for (const [index, text] of texts.entries())
    await createSection(request, 1, { heading: `Section ${index + 1}`, text })

  await page.goto('/games/1/condensed-rules/arrange')

  await expect(sectionContents(page)).toHaveText([
    'No text yet',
    '1 paragraph',
    '2 paragraphs · 2 bullets · 3 steps',
    '2 bullets',
    '2 bullets · 2 steps',
  ])
})

test.describe('dragging', () => {
  test('shows the new position in place of what\'s in the Section', { tag: '@also-desktop' }, async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Setup', text: 'Deal 5 cards.' })
    await createSection(request, 1, { heading: 'End', text: '- Count points' })
    await page.goto('/games/1/condensed-rules/arrange')

    await drag(page, sectionHandle(page, 'Setup'), await centerOf(sectionHandle(page, 'End')))
    await expect(liftedRow(page).getByText('Moving to position 2')).toBeVisible()
    await expect(liftedRow(page).getByText('1 paragraph')).toBeHidden()
    await page.mouse.up()

    await expect(sectionContents(page)).toHaveText(['1 bullet', '1 paragraph'])
    await expect(sectionContents(page).last()).toBeVisible()
  })

  test('moves a Section by its handle, saying where it goes', { tag: '@also-desktop' }, async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'A turn', 'End'])
    await page.goto('/games/1/condensed-rules/arrange')

    const top = await centerOf(sectionHandle(page, 'Setup'))
    await drag(page, sectionHandle(page, 'End'), await centerOf(sectionHandle(page, 'A turn')))
    await expect(liftedRow(page)).toContainText('Moving to position 2')
    await page.mouse.move(top.x, top.y, { steps: 5 })
    await expect(liftedRow(page)).toContainText('Moving to position 1')
    await page.mouse.up()

    await expect(liftedRow(page)).toHaveCount(0)
    await expect(arrangedHeadings(page)).toHaveText(['End', 'Setup', 'A turn'])
    await doneButton(page).click()
    await expect(sectionChips(page)).toHaveText(['End', 'Setup', 'A turn'])
  })

  test('can be followed by the arrow keys', { tag: '@also-desktop' }, async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'A turn', 'End'])
    await page.goto('/games/1/condensed-rules/arrange')
    await drag(page, sectionHandle(page, 'Setup'), await centerOf(sectionHandle(page, 'End')))
    await expect(liftedRow(page)).toContainText('Moving to position 3')
    await page.mouse.up()
    await expect(arrangedHeadings(page)).toHaveText(['A turn', 'End', 'Setup'])

    await sectionHandle(page, 'Setup').focus()
    await page.keyboard.press('ArrowUp')

    await expect(arrangedHeadings(page)).toHaveText(['A turn', 'Setup', 'End'])
  })

  test('shows the order it saves after the last Section was dragged away and back', { tag: '@also-desktop' }, async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'A turn', 'Scoring', 'End'])
    await page.goto('/games/1/condensed-rules/arrange')
    const lastPlace = await centerOf(sectionHandle(page, 'End'))
    await drag(page, sectionHandle(page, 'End'), await centerOf(sectionHandle(page, 'Scoring')))
    await expect(liftedRow(page)).toContainText('Moving to position 3')
    await page.mouse.move(lastPlace.x, lastPlace.y, { steps: 5 })
    await expect(liftedRow(page)).toContainText('Moving to position 4')
    await page.mouse.up()
    await expect(liftedRow(page)).toHaveCount(0)

    await drag(page, sectionHandle(page, 'Setup'), lastPlace)
    await expect(liftedRow(page)).toContainText('Moving to position 4')
    await page.mouse.up()

    await expect(arrangedHeadings(page)).toHaveText(['A turn', 'Scoring', 'End', 'Setup'])
    await doneButton(page).click()
    await expect(sectionChips(page)).toHaveText(['A turn', 'Scoring', 'End', 'Setup'])
  })

  test('leaves the next tap alone after a swipe within the row', async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'End'])
    await page.goto('/games/1/condensed-rules/arrange')

    await swipeWithoutClick(sectionHandle(page, 'Setup'))
    await expect(liftedRow(page)).toHaveCount(0)
    await doneButton(page).click()

    await expect(page).toHaveURL('/games/1/condensed-rules')
  })

  test('doesn\'t start from the rest of the row', { tag: '@also-desktop' }, async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'End'])
    await page.goto('/games/1/condensed-rules/arrange')

    await drag(page, arrangedHeadings(page).first(), await centerOf(sectionHandle(page, 'End')))
    await expect(liftedRow(page)).toHaveCount(0)
    await page.mouse.up()

    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'End'])
  })

  test('starts right away by touch, while the rest of the row scrolls the page', async ({ page, request, browserName }) => {
    // Playwright can only swipe through Chromium's own protocol.
    // eslint-disable-next-line playwright/no-skipped-test
    test.skip(browserName !== 'chromium')
    await startCondensedRules(request, 1, numberedHeadings(20))
    await page.goto('/games/1/condensed-rules/arrange')
    await touch(page, [
      await centerOf(sectionHandle(page, 'Section 1')),
      await centerOf(sectionHandle(page, 'Section 2')),
    ])

    await expect(arrangedHeadings(page).first()).toHaveText('Section 2')
    expect(await pageScrollTop(page)).toBe(0)

    await touch(page, [
      { x: 200, y: 500 },
      { x: 200, y: 200 },
    ])

    await expect.poll(() => pageScrollTop(page)).toBeGreaterThan(100)
    await expect(arrangedHeadings(page).first()).toHaveText('Section 2')
  })

  test('scrolls a long list near its edge', { tag: '@also-desktop' }, async ({ page, request }) => {
    await startCondensedRules(request, 1, numberedHeadings(20))
    await page.goto('/games/1/condensed-rules/arrange')

    const { x } = await centerOf(sectionHandle(page, 'Section 1'))
    await drag(page, sectionHandle(page, 'Section 1'), { x, y: page.viewportSize()!.height - 20 })
    await expect(arrangedHeadings(page).filter({ hasText: /^Section 20$/ })).toBeInViewport()
    await page.mouse.up()

    await expect(arrangedHeadings(page).first()).toHaveText('Section 2')
  })
})

test('opens after scrolling too', async ({ page, request }) => {
  await startCondensedRules(request, 1, numberedHeadings(10))
  await page.goto('/games/1/condensed-rules')
  await scrollToSection(page, 'Section 6')

  await expect(page.getByRole('link', { name: 'Arrange sections' })).toBeInViewport({ ratio: 0.99 })
  await page.getByRole('link', { name: 'Arrange sections' }).click()

  await expect(page).toHaveURL('/games/1/condensed-rules/arrange')
})

test('shows its title in full on a phone 320 px wide', async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await startCondensedRules(request, 1, ['Setup'])
  await page.goto('/games/1/condensed-rules/arrange')

  const title = page.getByRole('heading', { level: 1 })
  await expect(title).toHaveText('Arrange')
  await fontsLoaded(page)
  expect(await title.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0)
})

test('opens with a single Section, without the hint', async ({ page, request }) => {
  await startCondensedRules(request, 1, ['Setup'])
  await page.goto('/games/1/condensed-rules')
  await page.getByRole('link', { name: 'Arrange sections' }).click()

  await expect(arrangedHeadings(page)).toHaveText(['Setup'])
  await expect(page.getByText('drag to reorder')).toBeHidden()

  await createSection(request, 1, { heading: 'End', text: '' })
  await page.reload()
  await expect(page.getByText('drag to reorder')).toBeVisible()
})

test('says so when there\'s nothing to arrange', async ({ page }) => {
  await page.goto('/games/1/condensed-rules/arrange')
  await expect(page.getByRole('heading', { name: 'No sections yet' })).toBeVisible()

  await page.goto('/games/99/condensed-rules/arrange')
  await expect(page.getByRole('heading', { name: 'Game not found' })).toBeVisible()
})

test.describe('with a new order', () => {
  test.beforeEach(async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'A turn', 'End'])
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Arrange sections' }).click()
    await sectionHandle(page, 'Setup').focus()
    await page.keyboard.press('ArrowDown')
    await expect(arrangedHeadings(page)).toHaveText(['A turn', 'Setup', 'End'])
  })

  test('saves nothing when it was put back', async ({ page }) => {
    const orderRequests = recordOrderRequests(page)
    await page.keyboard.press('ArrowUp')
    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'A turn', 'End'])

    await doneButton(page).click()

    await expect(page).toHaveURL('/games/1/condensed-rules')
    expect(orderRequests).toHaveLength(0)
  })

  test('keeps it with an error when saving fails, until trying again works', async ({ page }) => {
    await failOrdering(page)

    await doneButton(page).click()

    await expect(page.getByRole('alert')).toContainText('Couldn\'t save the order.')
    await expect(arrangedHeadings(page)).toHaveText(['A turn', 'Setup', 'End'])

    await page.unrouteAll()
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(sectionChips(page)).toHaveText(['A turn', 'Setup', 'End'])
  })

  test('asks before leaving, and can keep it or discard it', async ({ page, request }) => {
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(leaveQuestion(page)).toContainText('Your new order will be lost.')
    await page.getByRole('button', { name: 'Keep editing' }).click()
    await expect(leaveQuestion(page)).toBeHidden()
    await expect(arrangedHeadings(page)).toHaveText(['A turn', 'Setup', 'End'])

    await page.evaluate(() => history.back())
    await expect(leaveQuestion(page)).toBeVisible()
    await page.getByRole('button', { name: 'Discard changes' }).click()
    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(sectionChips(page)).toHaveText(['Setup', 'A turn', 'End'])
    expect((await readGame(request, 1))?.sections).toMatchObject([
      { heading: 'Setup' },
      { heading: 'A turn' },
      { heading: 'End' },
    ])
  })

  test('stays until it\'s saved', async ({ page }) => {
    const answer = await holdRequests(page, '/api/games/*/condensed-rules/order')
    await doneButton(page).click()
    await expect(doneButton(page)).toBeDisabled()

    await page.evaluate(() => history.back())
    await expect(page).toHaveURL('/games/1/condensed-rules/arrange')
    await expect(leaveQuestion(page)).toBeHidden()

    answer()
    await expect(sectionChips(page)).toHaveText(['A turn', 'Setup', 'End'])
  })

  test('saves it before editing a Section, and keeps it on the way back', async ({ page, request }) => {
    const answer = await holdRequests(page, '/api/games/*/condensed-rules/order')
    await editButton(page, 'Setup').click()
    await expect(doneButton(page)).toBeDisabled()
    await expect(page).toHaveURL('/games/1/condensed-rules/arrange')

    answer()
    await expect(headingField(page)).toHaveValue('Setup')
    expect((await readGame(request, 1))?.sections).toMatchObject([
      { heading: 'A turn' },
      { heading: 'Setup' },
      { heading: 'End' },
    ])
    await headingField(page).fill('Set up')
    await saveButton(page).click()

    await expect(page).toHaveURL('/games/1/condensed-rules/arrange')
    await expect(arrangedHeadings(page)).toHaveText(['A turn', 'Set up', 'End'])
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(sectionChips(page)).toHaveText(['A turn', 'Set up', 'End'])
  })

  test('stays with an error when it can\'t be saved before editing a Section, until trying again opens it', async ({ page }) => {
    await failOrdering(page)

    await editButton(page, 'Setup').click()

    await expect(page.getByRole('alert')).toContainText('Couldn\'t save the order.')
    await expect(page).toHaveURL('/games/1/condensed-rules/arrange')
    await expect(arrangedHeadings(page)).toHaveText(['A turn', 'Setup', 'End'])

    await page.unrouteAll()
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(headingField(page)).toHaveValue('Setup')
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(arrangedHeadings(page)).toHaveText(['A turn', 'Setup', 'End'])
  })

  test('goes to the rules on Done, also after it couldn\'t be saved before editing a Section', async ({ page }) => {
    await failOrdering(page)
    await editButton(page, 'Setup').click()
    await expect(page.getByRole('alert')).toBeVisible()
    await page.unrouteAll()

    await doneButton(page).click()

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(sectionChips(page)).toHaveText(['A turn', 'Setup', 'End'])
  })

  test('puts a Section that was added elsewhere at the end', async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Scoring', text: '' })

    await doneButton(page).click()

    await expect(sectionChips(page)).toHaveText(['A turn', 'Setup', 'End', 'Scoring'])
  })
})

test.describe('with Expansions', () => {
  test.beforeEach(async ({ request }) => {
    const oceania = await createExpansion(request, 1, 'Oceania')
    const asia = await createExpansion(request, 1, 'Asia')
    await createSection(request, 1, { heading: 'Setup' })
    await createSection(request, 1, { heading: 'Duet', text: 'Share a map.', expansionId: asia.id })
    await createSection(request, 1, { heading: 'Nectar', text: 'Any food.', expansionId: oceania.id })
    await switchExpansionOff(request, 1, oceania.id)
  })

  test('labels their Sections, and says why one is hidden', async ({ page }) => {
    await page.goto('/games/1/condensed-rules/arrange')

    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'Duet', 'Nectar'])
    await expect(sectionContents(page)).toHaveText(['No text yet', '1 paragraph', 'Hidden · Oceania is off'])
    await expect(arrangedRow(page, 'Setup').getByTestId('pill')).toHaveCount(0)
    await expect(arrangedRow(page, 'Duet').getByTestId('pill')).toHaveText('Asia')
  })

  test('moves a hidden Section, which is in its new place once its Expansion is switched on', async ({ page }) => {
    await page.goto('/games/1/condensed-rules/arrange')
    await drag(page, sectionHandle(page, 'Nectar'), await centerOf(sectionHandle(page, 'Duet')))
    await expect(liftedRow(page).getByText('Moving to position 2')).toBeVisible()
    await expect(liftedRow(page).getByText('Oceania is off')).toBeHidden()
    await page.mouse.up()
    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'Nectar', 'Duet'])
    await doneButton(page).click()
    await expect(sectionChips(page)).toHaveText(['Setup', 'Duet'])

    await page.goto('/games/1')
    await expansionSwitch(page, 'Oceania').click()
    await page.getByRole('link', { name: 'Condensed rules' }).click()

    await expect(sectionChips(page)).toHaveText(['Setup', 'Nectar', 'Duet'])
  })

  test('edits a hidden Section with an unsaved order, and leads back by saving or cancelling', async ({ page }) => {
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Arrange sections' }).click()
    const orderRequests = recordOrderRequests(page)
    await sectionHandle(page, 'Nectar').focus()
    await page.keyboard.press('ArrowUp')
    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'Nectar', 'Duet'])

    await editButton(page, 'Nectar').click()
    await headingField(page).fill('Wild nectar')
    await saveButton(page).click()

    await expect(page).toHaveURL('/games/1/condensed-rules/arrange')
    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'Wild nectar', 'Duet'])

    await editButton(page, 'Wild nectar').click()
    await expect(headingField(page)).toHaveValue('Wild nectar')
    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(page).toHaveURL('/games/1/condensed-rules/arrange')
    expect(orderRequests).toHaveLength(1)
    await doneButton(page).click()
    await expect(page).toHaveURL('/games/1/condensed-rules')
  })
})

test.describe('deleting a Section', () => {
  test.beforeEach(async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'Dice', 'End'])
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Arrange sections' }).click()
  })

  test('asks first, and it\'s gone everywhere once confirmed', async ({ page, request }) => {
    await askToDeleteSection(page, 'Dice')
    await expect(deleteQuestion(page, 'Dice')).toContainText('This can\'t be undone.')
    expect((await readGame(request, 1))?.sections).toHaveLength(3)
    await confirmDeletingSection(page)

    await expect(deleteQuestion(page, 'Dice')).toBeHidden()
    await expect(page).toHaveURL('/games/1/condensed-rules/arrange')
    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'End'])
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(sectionChips(page)).toHaveText(['Setup', 'End'])
    await page.reload()
    await expect(sectionChips(page)).toHaveText(['Setup', 'End'])
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Setup', 'End'])
  })

  for (const [description, close] of [CANCEL_DELETING, ...WAYS_TO_CLOSE_SHEET]) {
    test(`leaves it when closed with ${description}, staying on the arrange screen`, async ({ page, request }) => {
      await askToDeleteSection(page, 'Dice')
      await close(page)

      await expect(deleteQuestion(page, 'Dice')).toBeHidden()
      await expect(page).toHaveURL('/games/1/condensed-rules/arrange')
      await expect(arrangedHeadings(page)).toHaveText(['Setup', 'Dice', 'End'])
      expect((await readGame(request, 1))?.sections).toHaveLength(3)
    })
  }

  test('keeps an unsaved order, which can still be saved', async ({ page }) => {
    const orderRequests = recordOrderRequests(page)
    await sectionHandle(page, 'End').focus()
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('ArrowUp')
    await expect(arrangedHeadings(page)).toHaveText(['End', 'Setup', 'Dice'])

    await askToDeleteSection(page, 'Dice')
    await confirmDeletingSection(page)

    await expect(arrangedHeadings(page)).toHaveText(['End', 'Setup'])
    expect(orderRequests).toHaveLength(0)
    await doneButton(page).click()
    await expect(sectionChips(page)).toHaveText(['End', 'Setup'])
    await page.reload()
    await expect(sectionChips(page)).toHaveText(['End', 'Setup'])
  })

  test('has nothing to save when the others are in their old order', async ({ page }) => {
    const orderRequests = recordOrderRequests(page)

    await askToDeleteSection(page, 'Setup')
    await confirmDeletingSection(page)
    await expect(arrangedHeadings(page)).toHaveText(['Dice', 'End'])
    await doneButton(page).click()

    await expect(sectionChips(page)).toHaveText(['Dice', 'End'])
    expect(orderRequests).toHaveLength(0)
  })

  test('doesn\'t offer to try editing it again once it\'s deleted', async ({ page }) => {
    await sectionHandle(page, 'Setup').focus()
    await page.keyboard.press('ArrowDown')
    await failOrdering(page)
    await editButton(page, 'Dice').click()
    await expect(page.getByRole('alert')).toContainText('Couldn\'t save the order.')

    await askToDeleteSection(page, 'Dice')
    await confirmDeletingSection(page)

    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'End'])
    await expect(page.getByRole('alert')).toBeHidden()
  })

  test('keeps the question open when going back while it\'s being deleted', async ({ page }) => {
    const answer = await holdRequests(page, '/api/games/*/sections/*')
    await askToDeleteSection(page, 'Dice')
    await confirmDeletingSection(page)
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Delete section' })).toBeDisabled()

    await goBackTwice(page)
    await expect(deleteQuestion(page, 'Dice')).toBeVisible()

    answer()
    await expect(deleteQuestion(page, 'Dice')).toBeHidden()
    await expect(page).toHaveURL('/games/1/condensed-rules/arrange')
    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'End'])
  })

  test('shows an error when it fails, until trying again works', async ({ page, request }) => {
    await failSaving(page)
    await askToDeleteSection(page, 'Dice')
    await confirmDeletingSection(page)

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t delete the Section. Try again.')
    await expect(deleteQuestion(page, 'Dice')).toBeVisible()
    expect((await readGame(request, 1))?.sections).toHaveLength(3)

    await page.unrouteAll()
    await confirmDeletingSection(page)
    await expect(deleteQuestion(page, 'Dice')).toBeHidden()
    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'End'])
  })

  test('counts as done when it was already deleted elsewhere', async ({ page, request }) => {
    const [, dice] = (await readGame(request, 1))!.sections
    await request.delete(`/api/games/1/sections/${dice!.id}`)

    await askToDeleteSection(page, 'Dice')
    await confirmDeletingSection(page)

    await expect(deleteQuestion(page, 'Dice')).toBeHidden()
    await expect(arrangedHeadings(page)).toHaveText(['Setup', 'End'])
  })
})

test.describe('deleting the last Section', () => {
  test.beforeEach(async ({ request }) => {
    await startCondensedRules(request, 1, ['Setup'])
  })

  test('brings back the start, from where going back leads to the Game page', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Wingspan' }).click()
    await page.getByRole('link', { name: 'Condensed rules' }).click()
    await page.getByRole('link', { name: 'Arrange sections' }).click()

    await askToDeleteSection(page, 'Setup')
    await confirmDeletingSection(page)

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(page.getByRole('button', { name: 'Start with sections' })).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL('/games/1')
    await expect(page.getByRole('link', { name: 'No condensed rules yet' })).toBeVisible()
    await page.goBack()
    await expect(page.getByTestId('hero-card').getByRole('link')).toHaveText('Open game')
  })

  test('leads there too when the arrange screen was opened directly', async ({ page }) => {
    await page.goto('/games/1/condensed-rules/arrange')

    await askToDeleteSection(page, 'Setup')
    await confirmDeletingSection(page)

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await page.getByRole('button', { name: 'Start with sections' }).click()
    await expect(sectionChips(page)).toHaveCount(4)
    await page.getByRole('button', { name: 'Back' }).click()
    await expect(page).toHaveURL('/games/1')
  })
})

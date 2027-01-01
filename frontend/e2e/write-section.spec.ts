import { arrangedHeadings, CANCEL_DELETING, confirmDeletingSection, deleteQuestion, editButton, numberedHeadings } from './utils/arrange-sections'
import { changeSection, createSection, expansionLabels, expectHeaderButtonsInsideMargins, scrollToSection, sectionChips, startCondensedRules } from './utils/condensed-rules'
import { createExpansion, deleteExpansion, switchExpansionOff, switchExpansionOn } from './utils/expansions'
import { fontsLoaded } from './utils/fonts'
import { readGame } from './utils/games'
import { holdRequests } from './utils/hold-requests'
import { createHouseRule } from './utils/house-rules'
import { goBackTwice, WAYS_TO_CLOSE_SHEET } from './utils/quick-actions'
import { recordTexts } from './utils/record-texts'
import { returnToTab } from './utils/return-to-tab'
import { askToDeleteOpenSection, caretAboveToolbar, closeKeyboard, deleteButton, expansionChip, expansionChoice, failSaving, formattingButton, headingField, hideKeyboardButton, leaveQuestion, nestedListText, numberedLines, openKeyboard, pasteText, saveButton, shownText, textField, typeNestedList } from './utils/section-editor'
import { HOUSE_COLOR, pressAndReadBackground, settledBackground, YOURS_COLOR } from './utils/settled-background'
import { expect, test } from './utils/test'
import { toasts } from './utils/toasts'

test.use({
  library: ['Wingspan'],
})

test.describe('adding a Section', () => {
  test('starts empty by writing the first Section, adding nothing until it\'s saved', async ({ page, request }) => {
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Start empty' }).click()
    await expect(page.getByRole('heading', { name: 'New section' })).toBeVisible()
    await expect(headingField(page)).toBeFocused()
    expect((await readGame(request, 1))?.sections).toEqual([])

    await headingField(page).fill('Setup')
    await textField(page).click()
    await page.keyboard.type('Deal 5 bird cards.')
    await saveButton(page).click()

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(sectionChips(page)).toHaveText(['Setup'])
    await expect(page.getByTestId('section-text')).toHaveText('Deal 5 bird cards.')
    await page.reload()
    await expect(page.getByTestId('section-text')).toHaveText('Deal 5 bird cards.')
  })

  test('adds a Section at the end from the header', async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'End'])
    await page.goto('/games/1/condensed-rules')

    await page.getByRole('link', { name: 'Add section' }).click()
    await headingField(page).fill('Birds')
    await saveButton(page).click()

    await expect(sectionChips(page)).toHaveText(['Setup', 'End', 'Birds'])
  })

  test('keeps the button in view as "Add" after scrolling', async ({ page, request }) => {
    await startCondensedRules(request, 1, [
      'Setup',
      'A turn',
      'Birds',
      'Food',
      'Eggs',
      'Habitats',
      'Scoring',
      'End',
    ])
    await page.goto('/games/1/condensed-rules')
    const addButton = page.getByRole('link', { name: 'Add section' })
    await expect(addButton).toHaveText('Add section')

    await scrollToSection(page, 'Eggs')

    await expect(addButton).toHaveText('Add')
    await expect(addButton).toBeInViewport({ ratio: 0.99 })
    await addButton.click()
    await expect(page).toHaveURL('/games/1/condensed-rules/new')
  })

  test('keeps the buttons of the header inside the margins on a phone 320 px wide', async ({ page, request }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await startCondensedRules(request, 1, numberedHeadings(10))
    await page.goto('/games/1/condensed-rules')
    const addButton = page.getByRole('link', { name: 'Add section' })
    await expect(addButton).toHaveText('Add', { useInnerText: true })
    await fontsLoaded(page)
    await expectHeaderButtonsInsideMargins(page)

    await scrollToSection(page, 'Section 6')

    await expect(page.getByTestId('compact-title')).toBeVisible()
    await expect(addButton).toHaveText('Add', { useInnerText: true })
    await expectHeaderButtonsInsideMargins(page)
  })

  for (const width of [344, 390, 412]) {
    test(`keeps the full label of the button on a phone ${width} px wide`, async ({ page, request }) => {
      await page.setViewportSize({ width, height: 800 })
      await startCondensedRules(request, 1, ['Setup'])
      await page.goto('/games/1/condensed-rules')

      await expect(page.getByRole('link', { name: 'Add section' })).toHaveText('Add section', { useInnerText: true })
      await fontsLoaded(page)
      await expectHeaderButtonsInsideMargins(page)
    })
  }

  test('needs a heading', async ({ page, request }) => {
    await page.goto('/games/1/condensed-rules/new')
    await textField(page).click()
    await page.keyboard.type('Deal 5 bird cards.')
    await expect(page.getByText('Add a heading.')).toBeHidden()

    await saveButton(page).click()

    await expect(page.getByText('Add a heading. It becomes this section\'s chip.')).toBeVisible()
    await expect(headingField(page)).toBeFocused()
    expect((await readGame(request, 1))?.sections).toEqual([])

    await page.keyboard.type('Setup')
    await expect(page.getByText('Add a heading.')).toBeHidden()
    await saveButton(page).click()
    await expect(sectionChips(page)).toHaveText(['Setup'])
  })
})

test.describe('editing a Section', () => {
  test('changes its heading and text', { tag: '@also-desktop' }, async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Setup', text: 'Deal **5** cards.' })
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Edit Setup' }).click()
    await expect(page.getByRole('heading', { name: 'Setup' })).toBeVisible()
    await expect(headingField(page)).toHaveValue('Setup')
    await expect(textField(page)).toHaveText('Deal 5 cards.')

    await headingField(page).fill('Getting ready')
    await textField(page).click()
    await textField(page).selectText()
    await page.keyboard.type('Shuffle.')
    await saveButton(page).click()

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(sectionChips(page)).toHaveText(['Getting ready'])
    await expect(page.getByTestId('section-text')).toHaveText('Shuffle.')
  })

  test('keeps the Save button yellow while saving', async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Setup', text: '' })
    await page.goto('/games/1/condensed-rules/1')
    const answer = await holdRequests(page, '/api/games/*/sections/*')
    await headingField(page).fill('Getting ready')
    await saveButton(page).click()

    await expect(saveButton(page)).toBeDisabled()
    expect(await settledBackground(saveButton(page))).toBe(YOURS_COLOR)

    answer()
    await expect(sectionChips(page)).toHaveText(['Getting ready'])
  })

  test('shows the Save button in its hover colour while pressed', async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Setup', text: '' })
    await page.goto('/games/1/condensed-rules/1')

    expect(await pressAndReadBackground(saveButton(page))).toBe(HOUSE_COLOR)
  })

  test('opens from "Add text" on a Section without text', async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'End'])
    await page.goto('/games/1/condensed-rules')

    await page.getByRole('link', { name: 'Add text to End' }).click()
    await expect(headingField(page)).toHaveValue('End')
    await textField(page).click()
    await page.keyboard.type('Count points.')
    await saveButton(page).click()

    await expect(page.getByTestId('section-text')).toHaveText('Count points.')
    await expect(page.getByRole('link', { name: 'Add text to End' })).toBeHidden()
    await expect(page.getByRole('link', { name: 'Add text to Setup' })).toBeVisible()
  })

  test('keeps bold, italic and lists the same after saving and reloading', { tag: '@also-desktop' }, async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup'])
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).click()
    await page.keyboard.type('# 5 * 2_a ')
    await formattingButton(page, 'Bold').click()
    await expect(formattingButton(page, 'Bold')).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.type('cards ')
    await formattingButton(page, 'Italic').click()
    await page.keyboard.type('each')
    await formattingButton(page, 'Bold').click()
    await formattingButton(page, 'Italic').click()
    await page.keyboard.press('Enter')
    await formattingButton(page, 'Bulleted list').click()
    await page.keyboard.type('Birds')
    await page.keyboard.press('Enter')
    await page.keyboard.type('Food')
    await page.keyboard.press('Enter')
    await page.keyboard.press('Enter')
    await formattingButton(page, 'Numbered list').click()
    await page.keyboard.type('Pick')
    await page.keyboard.press('Enter')
    await page.keyboard.type('Pay')

    const written = '<p># 5 * 2_a <strong>cards <em>each</em></strong></p><ul><li>Birds</li><li>Food</li></ul><ol><li>Pick</li><li>Pay</li></ol>'
    expect(await shownText(textField(page))).toBe(written)
    await saveButton(page).click()
    await expect(page.getByTestId('section-text')).toBeVisible()
    expect(await shownText(page.getByTestId('section-text'))).toBe(written)

    await page.reload()
    await expect(page.getByTestId('section-text')).toBeVisible()
    expect(await shownText(page.getByTestId('section-text'))).toBe(written)
    await page.getByRole('link', { name: 'Edit Setup' }).click()
    await expect(textField(page)).toBeVisible()
    expect(await shownText(textField(page))).toBe(written)
  })

  test('keeps a sub-step under an empty step when editing again', { tag: '@also-desktop' }, async ({ page, request }) => {
    await createSection(request, 1, { heading: 'A turn', text: '1. Draw\n2. Choose one\n\n   1. Pay 1 food\n3. Discard' })
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).getByText('Choose one').click()
    await page.keyboard.press('End')
    await page.keyboard.press('Enter')
    const withEmptyStep = '<ol><li>Draw</li><li>Choose one</li><li><ol><li>Pay 1 food</li></ol></li><li>Discard</li></ol>'
    expect(await shownText(textField(page))).toBe(withEmptyStep)
    await saveButton(page).click()

    await page.getByRole('link', { name: 'Edit A turn' }).click()
    await expect(textField(page)).toBeVisible()
    expect(await shownText(textField(page))).toBe(withEmptyStep)
    await textField(page).getByText('Discard').click()
    await page.keyboard.press('End')
    await page.keyboard.type(' 1 card')
    await saveButton(page).click()

    await expect(page.getByTestId('section-text')).toContainText('Discard 1 card')
    expect(await shownText(page.getByTestId('section-text'))).toBe(withEmptyStep.replace('Discard', 'Discard 1 card'))
  })

  for (const { name, text, shown } of [
    { name: 'bullets under an empty step', text: '1. Draw\n2. - Food\n   - Eggs\n3. Discard', shown: '<ol><li>Draw</li><li><ul><li>Food</li><li>Eggs</li></ul></li><li>Discard</li></ol>' },
    { name: 'bullets under an empty bullet', text: '- Birds\n- - Food\n- Eggs', shown: '<ul><li>Birds</li><li><ul><li>Food</li></ul></li><li>Eggs</li></ul>' },
    { name: 'steps under an empty step in an empty step', text: '1. 1. 1. Draw\n2. Discard', shown: '<ol><li><ol><li><ol><li>Draw</li></ol></li></ol></li><li>Discard</li></ol>' },
  ]) {
    test(`opens a saved text with ${name}, and keeps it after a change`, async ({ page, request }) => {
      await createSection(request, 1, { heading: 'A turn', text })
      await page.goto('/games/1/condensed-rules/1')
      await expect(textField(page)).toBeVisible()
      expect(await shownText(textField(page))).toBe(shown)

      await textField(page).getByRole('listitem').last().click()
      await page.keyboard.press('End')
      await page.keyboard.type('!')
      await saveButton(page).click()

      await expect(page.getByTestId('section-text')).toContainText('!')
      expect((await readGame(request, 1))?.sections[0]?.text).toBe(`${text}!`)
    })
  }

  test('keeps a list of 11 levels when editing again', { tag: '@also-desktop' }, async ({ page, request }) => {
    await createSection(request, 1, { heading: 'A turn' })
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).click()
    await typeNestedList(page, 11)
    await saveButton(page).click()

    await expect(page.getByTestId('section-text').getByText('L11', { exact: true })).toBeInViewport()
    expect((await readGame(request, 1))?.sections[0]?.text).toBe(nestedListText(11))

    await page.getByRole('link', { name: 'Edit A turn' }).click()
    await textField(page).getByText('L11', { exact: true }).click()
    await page.keyboard.press('End')
    await page.keyboard.type('!')
    await saveButton(page).click()

    await expect(page.getByTestId('section-text')).toContainText('L11!')
    expect((await readGame(request, 1))?.sections[0]?.text).toBe(`${nestedListText(11)}!`)
  })

  test('doesn\'t nest a list deeper than 11 levels', { tag: '@also-desktop' }, async ({ page, request }) => {
    await createSection(request, 1, { heading: 'A turn' })
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).click()
    await typeNestedList(page, 12)
    await saveButton(page).click()

    await expect(page.getByTestId('section-text')).toContainText('L12')
    expect((await readGame(request, 1))?.sections[0]?.text).toBe(`${nestedListText(11)}\n${'  '.repeat(10)}- L12`)
  })

  test('says so when a pasted list would go deeper than 11 levels', { tag: '@also-desktop' }, async ({ page, request }) => {
    await createSection(request, 1, { heading: 'A turn' })
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).click()
    await typeNestedList(page, 11)
    await pasteText(page, '<ul><li><p>Food</p><ul><li><p>Eggs</p></li></ul></li></ul>', 'text/html')

    await expect(toasts(page)).toContainText('Couldn\'t paste. Lists can be 11 levels deep at most.')
    await expect(textField(page)).not.toContainText('Eggs')
  })

  test('keeps a saved list that is deeper than you can nest, also after undoing', async ({ page, request }) => {
    await createSection(request, 1, {
      heading: 'A turn',
      text: nestedListText(13),
    })
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).getByText('L13', { exact: true }).click()
    await page.keyboard.press('Shift+Tab')
    await expect(textField(page).locator('ul')).toHaveCount(12)
    await page.keyboard.press('ControlOrMeta+z')
    await expect(textField(page).locator('ul')).toHaveCount(13)
    await textField(page).getByText('L1', { exact: true }).click()
    await page.keyboard.press('End')
    await page.keyboard.type('!')
    await saveButton(page).click()

    await expect(page.getByTestId('section-text')).toContainText('L1!')
    expect((await readGame(request, 1))?.sections[0]?.text).toBe(nestedListText(13).replace('L1', 'L1!'))
  })

  test('keeps asterisks and underscores as they were typed', { tag: '@also-desktop' }, async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Scoring', text: '' })
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).click()
    await page.keyboard.type('Score 2 * 3 * 4, **x** and _y_ points.')
    await saveButton(page).click()

    await expect(page.getByTestId('section-text')).toHaveText('Score 2 * 3 * 4, **x** and _y_ points.')
    await page.reload()
    await expect(page.getByTestId('section-text')).toHaveText('Score 2 * 3 * 4, **x** and _y_ points.')
  })

  test('keeps asterisks and underscores in pasted text', { tag: '@also-desktop' }, async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Scoring', text: '' })
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).click()
    await pasteText(page, 'Score 2 * 3 * 4, **x** and _y_ points.')

    await expect(textField(page)).toHaveText('Score 2 * 3 * 4, **x** and _y_ points.')
  })

  test('starts a list by typing its marker', { tag: '@also-desktop' }, async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Setup', text: '' })
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).click()
    await page.keyboard.type('- Deal 5 cards')

    await expect(textField(page).getByRole('listitem')).toHaveText('Deal 5 cards')
  })

  test('says so when the Section doesn\'t exist', async ({ page }) => {
    await page.goto('/games/1/condensed-rules/99')

    await expect(page.getByRole('heading', { name: 'Section not found' })).toBeVisible()
  })
})

test.describe('choosing an Expansion', () => {
  test('tags a new Section, which starts with "Base game"', async ({ page, request }) => {
    await createExpansion(request, 1, 'Oceania')
    await createExpansion(request, 1, 'Asia')
    await page.goto('/games/1/condensed-rules/new')
    await expect(expansionChoice(page).getByRole('button')).toHaveText(['Base game', 'Oceania', 'Asia'])
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')

    await headingField(page).fill('Nectar')
    await expansionChip(page, 'Oceania').click()
    await expect(expansionChip(page, 'Oceania')).toHaveAttribute('aria-pressed', 'true')
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'false')
    await saveButton(page).click()

    await expect(expansionLabels(page)).toHaveText(['Oceania'])
    await page.reload()
    await expect(expansionLabels(page)).toHaveText(['Oceania'])
  })

  test('changes a Section\'s Expansion to another one, or none again', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Oceania')
    await createExpansion(request, 1, 'Asia')
    await createSection(request, 1, { heading: 'Nectar', expansionId })
    await page.goto('/games/1/condensed-rules')

    await page.getByRole('link', { name: 'Edit Nectar' }).click()
    await expect(expansionChip(page, 'Oceania')).toHaveAttribute('aria-pressed', 'true')
    await expansionChip(page, 'Asia').click()
    await saveButton(page).click()
    await expect(expansionLabels(page)).toHaveText(['Asia'])

    await page.getByRole('link', { name: 'Edit Nectar' }).click()
    await expansionChip(page, 'Base game').click()
    await saveButton(page).click()
    await expect(sectionChips(page)).toHaveText(['Nectar'])
    await expect(expansionLabels(page)).toHaveCount(0)
  })

  test('isn\'t there for a Game without Expansions', async ({ page }) => {
    await page.goto('/games/1/condensed-rules/new')

    await expect(headingField(page)).toBeVisible()
    await expect(expansionChoice(page)).toBeHidden()
  })

  test('asks before leaving when only the Expansion changed', async ({ page, request }) => {
    await createExpansion(request, 1, 'Oceania')
    await createSection(request, 1, { heading: 'Nectar' })
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Edit Nectar' }).click()

    await expansionChip(page, 'Oceania').click()
    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(leaveQuestion(page)).toContainText('Your changes to Nectar will be lost.')
  })
})

test.describe('when saving fails', () => {
  test('keeps the text with a generic error, until trying again works', async ({ page }) => {
    await page.goto('/games/1/condensed-rules/new')
    await headingField(page).fill('Setup')
    await textField(page).click()
    await page.keyboard.type('Deal 5 bird cards.')
    await failSaving(page)

    await saveButton(page).click()

    await expect(page.getByRole('alert')).toContainText('Couldn\'t save. Your text is still here.')
    await expect(headingField(page)).toHaveValue('Setup')
    await expect(textField(page)).toHaveText('Deal 5 bird cards.')

    await page.unrouteAll()
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByTestId('section-text')).toHaveText('Deal 5 bird cards.')
  })

  test('keeps the text when the Game was deleted elsewhere', async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup'])
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).click()
    await page.keyboard.type('Deal 5 bird cards.')
    await request.delete('/api/games/1')
    const refetched = page.waitForResponse('/api/games')

    await saveButton(page).click()

    await expect(page.getByRole('alert')).toContainText('Couldn\'t save.')
    await refetched
    await expect(textField(page)).toHaveText('Deal 5 bird cards.')
  })
})

test.describe('when the Section was changed elsewhere', () => {
  test('keeps the heading you typed, and takes over the newer text', async ({ page, request }) => {
    const setup = await createSection(request, 1, { heading: 'Setup', text: 'Deal 5 bird cards.' })
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Edit Setup' }).click()
    await headingField(page).fill('Getting ready')
    await changeSection(request, 1, { ...setup, heading: 'Preparing', text: 'Deal **6** bird cards.' })
    await returnToTab(page)

    await expect.poll(() => shownText(textField(page))).toBe('<p>Deal <strong>6</strong> bird cards.</p>')
    await expect(headingField(page)).toHaveValue('Getting ready')
    await saveButton(page).click()

    await expect(page.getByTestId('section-text')).toHaveText('Deal 6 bird cards.')
    expect((await readGame(request, 1))?.sections).toEqual([
      { ...setup, heading: 'Getting ready', text: 'Deal **6** bird cards.' },
    ])
  })

  test('keeps the text you typed, and takes over the newer heading and Expansion', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Oceania')
    const setup = await createSection(request, 1, { heading: 'Setup', text: 'Deal 5 bird cards.' })
    await page.goto('/games/1/condensed-rules/1')
    await textField(page).click()
    await textField(page).selectText()
    await page.keyboard.type('Take food.')
    await changeSection(request, 1, {
      ...setup,
      heading: 'Getting ready',
      text: 'Deal 6 bird cards.',
      expansionId,
    })
    await returnToTab(page)

    await expect(headingField(page)).toHaveValue('Getting ready')
    await expect(page.getByRole('heading', { name: 'Getting ready' })).toBeVisible()
    await expect(expansionChip(page, 'Oceania')).toHaveAttribute('aria-pressed', 'true')
    await expect(textField(page)).toHaveText('Take food.')
    await saveButton(page).click()

    await expect(page.getByTestId('section-text')).toHaveText('Take food.')
    expect((await readGame(request, 1))?.sections).toEqual([
      {
        ...setup,
        heading: 'Getting ready',
        text: 'Take food.',
        expansionId,
      },
    ])
  })

  test('takes over a newer list that is deeper than you can nest', async ({ page, request }) => {
    const setup = await createSection(request, 1, { heading: 'Setup', text: 'Deal 5 bird cards.' })
    await page.goto('/games/1/condensed-rules/1')
    await expect(textField(page)).toHaveText('Deal 5 bird cards.')
    await changeSection(request, 1, {
      ...setup,
      text: nestedListText(13),
    })
    await returnToTab(page)

    await expect(textField(page).locator('ul')).toHaveCount(13)
  })

  test('doesn\'t ask before leaving when nothing was typed', async ({ page, request }) => {
    const setup = await createSection(request, 1, { heading: 'Setup', text: 'Deal 5 bird cards.' })
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Edit Setup' }).click()
    await expect(textField(page)).toHaveText('Deal 5 bird cards.')
    // Not as the editor itself would write it.
    await changeSection(request, 1, { ...setup, heading: 'Getting ready', text: '* Deal 6 bird cards.\n\n\n' })
    await returnToTab(page)
    await expect(textField(page)).toHaveText('Deal 6 bird cards.')

    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(page).toHaveURL('/games/1/condensed-rules')
  })

  test('undoing what you typed leads back to the newer text', async ({ page, request }) => {
    const setup = await createSection(request, 1, { heading: 'Setup', text: 'Deal 5 bird cards.' })
    await page.goto('/games/1/condensed-rules/1')
    await expect(textField(page)).toHaveText('Deal 5 bird cards.')
    await changeSection(request, 1, { ...setup, text: 'Deal 6 bird cards.' })
    await returnToTab(page)
    await expect(textField(page)).toHaveText('Deal 6 bird cards.')
    await textField(page).click()
    await page.keyboard.type('Draw.')

    for (let undos = 0; undos < 3; undos++)
      await page.keyboard.press('ControlOrMeta+z')

    await expect(textField(page)).toHaveText('Deal 6 bird cards.')
  })

  test('stays open with your text when it was deleted', async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Setup', text: 'Deal 5 bird cards.' })
    await createSection(request, 1, { heading: 'Birds' })
    await page.goto('/games/1/condensed-rules/1')
    await headingField(page).fill('Getting ready')
    await request.delete('/api/games/1/sections/1')
    await returnToTab(page)

    await saveButton(page).click()

    await expect(page.getByRole('alert')).toContainText('Couldn\'t save. Your text is still here.')
    await expect(headingField(page)).toHaveValue('Getting ready')
    await expect(textField(page)).toHaveText('Deal 5 bird cards.')
  })
})

test.describe('when an Expansion was changed elsewhere', () => {
  test('goes back to "Base game" when the chosen one was deleted, and can then be saved', async ({ page, request }) => {
    const { id } = await createExpansion(request, 1, 'Oceania')
    await createExpansion(request, 1, 'Asia')
    await page.goto('/games/1/condensed-rules/new')
    await headingField(page).fill('Nectar')
    await textField(page).click()
    await page.keyboard.type('It\'s wild.')
    await expansionChip(page, 'Oceania').click()
    await deleteExpansion(request, 1, id)

    await saveButton(page).click()
    await expect(page.getByRole('alert')).toContainText('Couldn\'t save.')
    await expect(expansionChoice(page).getByRole('button')).toHaveText(['Base game', 'Asia'])
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')
    await expect(headingField(page)).toHaveValue('Nectar')
    await expect(textField(page)).toHaveText('It\'s wild.')
    await page.getByRole('button', { name: 'Try again' }).click()

    await expect(page.getByTestId('section-text')).toHaveText('It\'s wild.')
    expect((await readGame(request, 1))?.sections).toMatchObject([
      { heading: 'Nectar', text: 'It\'s wild.', expansionId: null },
    ])
  })

  test('goes back to "Base game" in an existing Section too', async ({ page, request }) => {
    const { id } = await createExpansion(request, 1, 'Oceania')
    await createExpansion(request, 1, 'Asia')
    await createSection(request, 1, { heading: 'Nectar', text: 'It\'s wild.' })
    await page.goto('/games/1/condensed-rules/1')
    await headingField(page).fill('Food')
    await expansionChip(page, 'Oceania').click()
    await deleteExpansion(request, 1, id)
    await returnToTab(page)

    await expect(expansionChoice(page).getByRole('button')).toHaveText(['Base game', 'Asia'])
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')
    await saveButton(page).click()

    await expect(page).toHaveURL('/games/1/condensed-rules')
    expect((await readGame(request, 1))?.sections).toMatchObject([
      { heading: 'Food', text: 'It\'s wild.', expansionId: null },
    ])
  })

  test('doesn\'t ask before leaving when the Section\'s own Expansion was deleted', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Oceania')
    await createExpansion(request, 1, 'Asia')
    await createSection(request, 1, { heading: 'Nectar', expansionId })
    await page.goto('/games/1/condensed-rules/1')
    await expect(expansionChip(page, 'Oceania')).toHaveAttribute('aria-pressed', 'true')
    await deleteExpansion(request, 1, expansionId)
    await returnToTab(page)
    await expect(expansionChip(page, 'Base game')).toHaveAttribute('aria-pressed', 'true')

    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(page).toHaveURL('/games/1/condensed-rules')
  })

  test('says that the Section is hidden while the Expansion is off', async ({ page, request }) => {
    const { id: expansionId } = await createExpansion(request, 1, 'Oceania')
    await createSection(request, 1, { heading: 'Nectar', expansionId })
    await page.goto('/games/1/condensed-rules/1')
    await headingField(page).fill('Food')
    await textField(page).click()
    await page.keyboard.type('It\'s wild.')
    await switchExpansionOff(request, 1, expansionId)
    await returnToTab(page)
    await expect(expansionChoice(page).getByRole('status')).toHaveText('Oceania is off, so this section is hidden for now.')

    await switchExpansionOn(request, 1, expansionId)
    await returnToTab(page)

    await expect(expansionChoice(page).getByRole('status')).toBeEmpty()
    await expect(headingField(page)).toHaveValue('Food')
    await expect(textField(page)).toHaveText('It\'s wild.')
  })
})

test.describe('leaving', () => {
  test.beforeEach(async ({ page, request }) => {
    await createSection(request, 1, { heading: 'Setup', text: 'Deal 5 cards.' })
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Edit Setup' }).click()
    await expect(textField(page)).toBeVisible()
  })

  test('goes back right away without changes', async ({ page }) => {
    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(page).toHaveURL('/games/1/condensed-rules')
  })

  test('asks first with unsaved changes, and can keep editing or discard them', async ({ page, request }) => {
    await textField(page).click()
    await textField(page).selectText()
    await page.keyboard.type('Shuffle.')

    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect(leaveQuestion(page)).toContainText('Your changes to Setup will be lost.')
    await expect(leaveQuestion(page)).toHaveAccessibleDescription('Your changes to Setup will be lost.')
    await page.getByRole('button', { name: 'Keep editing' }).click()
    await expect(leaveQuestion(page)).toBeHidden()
    await expect(textField(page)).toHaveText('Shuffle.')

    await page.getByRole('button', { name: 'Cancel' }).click()
    await page.getByRole('button', { name: 'Discard changes' }).click()
    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(page.getByTestId('section-text')).toHaveText('Deal 5 cards.')
    expect((await readGame(request, 1))?.sections).toMatchObject([
      { text: 'Deal 5 cards.' },
    ])
  })

  test('asks too when going back in the browser, where going back again closes the question', async ({ page }) => {
    await headingField(page).fill('Getting ready')

    await page.evaluate(() => history.back())
    await expect(leaveQuestion(page)).toBeVisible()
    await expect(page).toHaveURL(/\/condensed-rules\/\d+$/)

    await page.evaluate(() => history.back())
    await expect(leaveQuestion(page)).toBeHidden()
    await expect(headingField(page)).toHaveValue('Getting ready')

    await page.evaluate(() => history.back())
    await page.getByRole('button', { name: 'Discard changes' }).click()
    await expect(page).toHaveURL('/games/1/condensed-rules')
  })

  test('stays until the Section is saved', async ({ page }) => {
    const answer = await holdRequests(page, '/api/games/*/sections/*')
    await headingField(page).fill('Getting ready')
    await saveButton(page).click()
    await expect(saveButton(page)).toBeDisabled()

    await page.evaluate(() => history.back())
    await expect(page).toHaveURL(/\/condensed-rules\/\d+$/)
    await expect(leaveQuestion(page)).toBeHidden()

    answer()
    await expect(sectionChips(page)).toHaveText(['Getting ready'])
  })
})

test.describe('deleting a Section', () => {
  test.beforeEach(async ({ page, request }) => {
    await startCondensedRules(request, 1, ['Setup', 'Birds'])
    await page.goto('/games/1')
    await page.getByRole('link', { name: 'Condensed rules' }).click()
  })

  test('asks first, then leads back to the Condensed rules', async ({ page, request }) => {
    await page.getByRole('link', { name: 'Edit Birds' }).click()
    await askToDeleteOpenSection(page)
    await expect(deleteQuestion(page, 'Birds')).toContainText('This can\'t be undone.')
    expect((await readGame(request, 1))?.sections).toHaveLength(2)

    await confirmDeletingSection(page)

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(sectionChips(page)).toHaveText(['Setup'])
    expect((await readGame(request, 1))?.sections).toMatchObject([
      { heading: 'Setup' },
    ])
    await page.goBack()
    await expect(page).toHaveURL('/games/1')
  })

  test('leads back to the arrange screen when it was opened from there', async ({ page }) => {
    await page.getByRole('link', { name: 'Arrange sections' }).click()
    await editButton(page, 'Birds').click()

    await askToDeleteOpenSection(page)
    await confirmDeletingSection(page)

    await expect(page).toHaveURL('/games/1/condensed-rules/arrange')
    await expect(arrangedHeadings(page)).toHaveText(['Setup'])
  })

  test('isn\'t offered for a new Section', async ({ page }) => {
    await page.getByRole('link', { name: 'Add section' }).click()

    await expect(textField(page)).toBeVisible()
    await expect(deleteButton(page)).toBeHidden()
  })

  test('isn\'t offered while you write the text with the keyboard open', async ({ page }) => {
    await page.getByRole('link', { name: 'Edit Birds' }).click()
    await textField(page).click()
    await expect(deleteButton(page)).toBeVisible()

    await openKeyboard(page, 300)
    await expect(deleteButton(page)).toBeHidden()

    await hideKeyboardButton(page).click()
    await closeKeyboard(page)
    await expect(deleteButton(page)).toBeVisible()
  })

  test('isn\'t offered while you type the heading with the keyboard open', async ({ page, request }) => {
    await createExpansion(request, 1, 'Oceania')
    await page.goto('/games/1/condensed-rules')
    await page.getByRole('link', { name: 'Edit Birds' }).click()
    await headingField(page).click()
    await expect(deleteButton(page)).toBeVisible()

    await openKeyboard(page, 300)
    await expect(deleteButton(page)).toBeHidden()
    await expect(headingField(page)).toBeFocused()
    await expect(headingField(page)).toBeVisible()
    await expect(expansionChoice(page)).toBeVisible()

    await closeKeyboard(page)
    await expect(deleteButton(page)).toBeVisible()
  })

  test('asks about the saved heading, and not about unsaved changes', async ({ page, request }) => {
    await page.getByRole('link', { name: 'Edit Birds' }).click()
    await headingField(page).fill('Fish')
    await askToDeleteOpenSection(page)
    await expect(deleteQuestion(page, 'Birds')).toBeVisible()

    await confirmDeletingSection(page)

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(leaveQuestion(page)).toBeHidden()
    expect((await readGame(request, 1))?.sections).toHaveLength(1)
  })

  for (const [description, close] of [CANCEL_DELETING, ...WAYS_TO_CLOSE_SHEET]) {
    test(`keeps it, and what was typed, when closed with ${description}`, async ({ page, request }) => {
      await page.getByRole('link', { name: 'Edit Birds' }).click()
      await headingField(page).fill('Fish')
      await textField(page).click()
      await page.keyboard.type('Swim.')
      await askToDeleteOpenSection(page)
      await close(page)

      await expect(deleteQuestion(page, 'Birds')).toBeHidden()
      await expect(headingField(page)).toHaveValue('Fish')
      await expect(textField(page)).toHaveText('Swim.')
      expect((await readGame(request, 1))?.sections).toHaveLength(2)
    })
  }

  test('counts a House rule that was added elsewhere, and keeps what was typed', async ({ page, request }) => {
    await page.getByRole('link', { name: 'Edit Birds' }).click()
    await headingField(page).fill('Fish')
    await textField(page).click()
    await page.keyboard.type('Swim.')
    await createHouseRule(request, 1, { text: 'No snacks.', sectionId: 2 })
    await returnToTab(page)

    await askToDeleteOpenSection(page)
    await expect(deleteQuestion(page, 'Birds')).toContainText('Its 1 house rule isn\'t lost: it moves to the whole-game house rules at the top. This can\'t be undone.')

    const [, cancelDeleting] = CANCEL_DELETING
    await cancelDeleting(page)
    await expect(deleteQuestion(page, 'Birds')).toBeHidden()
    await expect(headingField(page)).toHaveValue('Fish')
    await expect(textField(page)).toHaveText('Swim.')
  })

  test('no longer counts a House rule that was removed elsewhere', async ({ page, request }) => {
    const { id } = await createHouseRule(request, 1, { text: 'No snacks.', sectionId: 2 })
    await createHouseRule(request, 1, { text: 'Start with five.', sectionId: 2 })
    await page.goto('/games/1/condensed-rules/2')
    await expect(deleteButton(page)).toBeVisible()
    await request.delete(`/api/games/1/house-rules/${id}`)
    await returnToTab(page)

    await askToDeleteOpenSection(page)
    await expect(deleteQuestion(page, 'Birds')).toContainText('Its 1 house rule isn\'t lost')
  })

  test('goes by the last known House rules when the Game was deleted elsewhere', async ({ page, request }) => {
    await page.getByRole('link', { name: 'Edit Birds' }).click()
    await createHouseRule(request, 1, { text: 'No snacks.', sectionId: 2 })
    await returnToTab(page)
    await request.delete('/api/games/1')
    await returnToTab(page)

    await askToDeleteOpenSection(page)
    await expect(deleteQuestion(page, 'Birds')).toContainText('Its 1 house rule isn\'t lost')
  })

  test('keeps the sentence about its House rules until the question is gone', async ({ page, request }) => {
    await createHouseRule(request, 1, { text: 'No snacks.', sectionId: 2 })
    await page.goto('/games/1/condensed-rules/2')
    await askToDeleteOpenSection(page)
    const shownTexts = await recordTexts(deleteQuestion(page, 'Birds'))

    await confirmDeletingSection(page)
    await expect(page).toHaveURL('/games/1/condensed-rules')

    expect((await shownTexts()).filter(text => !text.includes('Its 1 house rule isn\'t lost'))).toEqual([])
  })

  test('keeps the question open when going back while it\'s being deleted', async ({ page }) => {
    const answer = await holdRequests(page, '/api/games/*/sections/*')
    await page.getByRole('link', { name: 'Edit Birds' }).click()
    await askToDeleteOpenSection(page)
    await confirmDeletingSection(page)
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Delete section' })).toBeDisabled()

    await goBackTwice(page)
    await expect(deleteQuestion(page, 'Birds')).toBeVisible()

    answer()
    await expect(deleteQuestion(page, 'Birds')).toBeHidden()
    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(sectionChips(page)).toHaveText(['Setup'])
  })

  test('shows an error when it fails, until trying again works', async ({ page, request }) => {
    await page.getByRole('link', { name: 'Edit Birds' }).click()
    await failSaving(page)
    await askToDeleteOpenSection(page)
    await confirmDeletingSection(page)

    await expect(page.getByRole('alert')).toHaveText('Couldn\'t delete it. Try again.')
    await expect(deleteQuestion(page, 'Birds')).toBeVisible()
    expect((await readGame(request, 1))?.sections).toHaveLength(2)

    await page.unrouteAll()
    await confirmDeletingSection(page)
    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(sectionChips(page)).toHaveText(['Setup'])
  })
})

test.describe('deleting the last Section', () => {
  test.beforeEach(async ({ request }) => {
    await startCondensedRules(request, 1, ['Setup'])
  })

  test('brings back the start, from where going back leads to the Game page', async ({ page }) => {
    await page.goto('/games/1')
    await page.getByRole('link', { name: 'Condensed rules' }).click()
    await page.getByRole('link', { name: 'Edit Setup' }).click()

    await askToDeleteOpenSection(page)
    await confirmDeletingSection(page)

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(page.getByRole('button', { name: 'Start with sections' })).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL('/games/1')
  })

  test('skips the arrange screen when it was opened from there', async ({ page }) => {
    await page.goto('/games/1')
    await page.getByRole('link', { name: 'Condensed rules' }).click()
    await page.getByRole('link', { name: 'Arrange sections' }).click()
    await editButton(page, 'Setup').click()

    await askToDeleteOpenSection(page)
    await confirmDeletingSection(page)

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(page.getByRole('button', { name: 'Start with sections' })).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL('/games/1')
  })

  test('skips the arrange screen too when that was opened directly', async ({ page }) => {
    await page.goto('/games/1/condensed-rules/arrange')
    await editButton(page, 'Setup').click()

    await askToDeleteOpenSection(page)
    await confirmDeletingSection(page)

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(page.getByRole('button', { name: 'Start with sections' })).toBeVisible()
    await page.getByRole('button', { name: 'Back' }).click()
    await expect(page).toHaveURL('/games/1')
  })

  test('leads to the start when the edit screen was opened directly', async ({ page }) => {
    await page.goto('/games/1/condensed-rules/1')

    await askToDeleteOpenSection(page)
    await confirmDeletingSection(page)

    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(page.getByRole('button', { name: 'Start with sections' })).toBeVisible()
  })
})

test('keeps the toolbar right above the keyboard, with less room for the heading', async ({ page, request }) => {
  const { id: expansionId } = await createExpansion(request, 1, 'Oceania')
  await createSection(request, 1, { heading: 'Setup', text: 'Deal 5 cards.', expansionId })
  await page.goto('/games/1/condensed-rules/1')
  await textField(page).click()
  await expect(headingField(page)).toBeVisible()

  await openKeyboard(page, 300)

  await expect(headingField(page)).toBeHidden()
  await expect(expansionChoice(page)).toBeHidden()
  await expect(page.getByTestId('pill')).toHaveText('Oceania')
  const toolbar = (await page.getByRole('toolbar', { name: 'Formatting' }).boundingBox())!
  const keyboardTop = page.viewportSize()!.height - 300
  expect(toolbar.y + toolbar.height).toBeLessThanOrEqual(keyboardTop)
  expect(toolbar.y + toolbar.height).toBeGreaterThan(keyboardTop - 50)

  await formattingButton(page, 'Bold').click()
  await expect(textField(page)).toBeFocused()
  await hideKeyboardButton(page).click()
  await expect(textField(page)).not.toBeFocused()
  await expect(headingField(page)).toBeVisible()
  await expect(formattingButton(page, 'Bold')).toBeVisible()
})

test('hides the toolbar while you type the heading with the keyboard open', async ({ page, request }) => {
  await createSection(request, 1, { heading: 'Setup', text: 'Deal 5 cards.' })
  await page.goto('/games/1/condensed-rules/1')
  await headingField(page).click()
  await expect(formattingButton(page, 'Bold')).toBeVisible()

  await openKeyboard(page, 300)
  await expect(formattingButton(page, 'Bold')).toBeHidden()
  await expect(hideKeyboardButton(page)).toBeHidden()

  await textField(page).click()
  await expect(formattingButton(page, 'Bold')).toBeVisible()
  await expect(hideKeyboardButton(page)).toBeVisible()

  await hideKeyboardButton(page).click()
  await headingField(page).click()
  await expect(formattingButton(page, 'Bold')).toBeHidden()

  await closeKeyboard(page)
  await expect(headingField(page)).toBeFocused()
  await expect(formattingButton(page, 'Bold')).toBeVisible()
})

test('hides the toolbar while the heading of a new Section has the focus by itself', async ({ page }) => {
  await page.goto('/games/1/condensed-rules/new')
  await expect(headingField(page)).toBeFocused()
  await expect(formattingButton(page, 'Bold')).toBeVisible()

  await openKeyboard(page, 300)
  await expect(formattingButton(page, 'Bold')).toBeHidden()
  await expect(hideKeyboardButton(page)).toBeHidden()

  await textField(page).click()
  await expect(formattingButton(page, 'Bold')).toBeVisible()
})

test('keeps the line you write in view above the toolbar and the keyboard', async ({ page, request }) => {
  await createSection(request, 1, {
    heading: 'Setup',
    text: numberedLines(30),
  })
  await page.goto('/games/1/condensed-rules/1')
  await textField(page).click()
  await textField(page).selectText()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await page.keyboard.type('The end')
  expect(await caretAboveToolbar(page)).toBeGreaterThanOrEqual(0)

  await openKeyboard(page, 300)
  await expect.poll(() => caretAboveToolbar(page)).toBeGreaterThanOrEqual(0)

  await page.keyboard.press('Enter')
  await page.keyboard.type('The very end')
  expect(await caretAboveToolbar(page)).toBeGreaterThanOrEqual(0)
})

test('keeps the line you tap in view when the toolbar comes back over it', async ({ page, request }) => {
  await createSection(request, 1, {
    heading: 'Setup',
    text: numberedLines(30),
  })
  await page.goto('/games/1/condensed-rules/1')
  await headingField(page).fill('')
  await openKeyboard(page, 300)
  await expect(formattingButton(page, 'Bold')).toBeHidden()

  const textLeft = (await textField(page).boundingBox())!.x
  await page.touchscreen.tap(textLeft + 40, page.viewportSize()!.height - 300 - 20)

  await expect(textField(page)).toBeFocused()
  await expect(formattingButton(page, 'Bold')).toBeVisible()
  await expect.poll(() => caretAboveToolbar(page)).toBeGreaterThanOrEqual(0)
})

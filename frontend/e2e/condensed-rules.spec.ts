import { currentChip, distanceBelowChips, scrollToSection, SECTION_PADDING, sectionChips, startCondensedRules } from './utils/condensed-rules'
import { expect, test } from './utils/test'

test.use({
  library: ['Wingspan'],
})

test.describe('starting', () => {
  test('starts with four Sections from the Game page, which then counts them', async ({ page }) => {
    await page.goto('/games/1')
    await page.getByRole('link', { name: 'No condensed rules yet' }).click()
    await expect(page).toHaveURL('/games/1/condensed-rules')
    await expect(page.getByText('Nothing written yet')).toBeVisible()

    await page.getByRole('button', { name: 'Start with sections' }).click()

    await expect(sectionChips(page)).toHaveText(['Setup', 'A turn', 'Scoring', 'End'])
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Setup', 'A turn', 'Scoring', 'End'])
    await expect(page.getByText('4 sections · 4 still empty')).toBeVisible()

    await page.getByRole('button', { name: 'Back' }).click()
    await expect(page).toHaveURL('/games/1')
    await expect(page.getByRole('link', { name: 'Condensed rules' })).toContainText('4 sections')
    await page.reload()
    await expect(page.getByRole('link', { name: 'Condensed rules' })).toContainText('4 sections')
  })

  test('shows an error when it fails, until trying again works', async ({ page }) => {
    await page.goto('/games/1/condensed-rules')
    await page.route('/api/games/*/condensed-rules', route => route.fulfill({
      status: 500,
      json: { error: 'Nope' },
    }))

    await page.getByRole('button', { name: 'Start with sections' }).click()
    await expect(page.getByRole('alert')).toHaveText('Couldn\'t add the Sections. Try again.')

    await page.unrouteAll()
    await page.getByRole('button', { name: 'Start with sections' }).click()
    await expect(sectionChips(page)).toHaveCount(4)
  })

  test('shows the Sections that were added elsewhere meanwhile, without adding more', async ({ page, request }) => {
    await page.goto('/games/1/condensed-rules')
    await expect(page.getByRole('button', { name: 'Start with sections' })).toBeVisible()
    await startCondensedRules(request, 1, ['Birds'])

    await page.getByRole('button', { name: 'Start with sections' }).click()

    await expect(sectionChips(page)).toHaveText(['Birds'])
  })
})

test.describe('reading', () => {
  test.beforeEach(async ({ page, request }) => {
    await startCondensedRules(request, 1, [
      'Setup',
      'A turn',
      'Birds',
      'Food',
      'Eggs',
      'Habitats',
      'Bonus cards',
      'Round goals',
      'Scoring',
      'End',
    ])
    await page.goto('/games/1/condensed-rules')
  })

  test('jumps to a Section from its chip, also to the last one', async ({ page }) => {
    await expect(currentChip(page)).toHaveText('Setup')

    for (const heading of ['Birds', 'End', 'A turn']) {
      await sectionChips(page).filter({ hasText: heading }).click()

      await expect(currentChip(page)).toHaveText(heading)
      expect(await distanceBelowChips(page, heading)).toBeCloseTo(SECTION_PADDING, 0)
    }
  })

  test('highlights the chip of the Section you\'re in while scrolling, and brings it into view', async ({ page }) => {
    const roundGoals = sectionChips(page).filter({ hasText: 'Round goals' })
    await expect(roundGoals).not.toBeInViewport()

    await scrollToSection(page, 'Round goals')

    await expect(currentChip(page)).toHaveText('Round goals')
    await expect(roundGoals).toBeInViewport({ ratio: 1 })

    await scrollToSection(page, 'Setup')

    await expect(currentChip(page)).toHaveText('Setup')
    await expect(sectionChips(page).first()).toBeInViewport({ ratio: 1 })
  })

  test('shrinks the header to the Game\'s name while scrolling, keeping the chips in view', async ({ page }) => {
    const title = page.getByRole('heading', { name: 'Wingspan' })
    const compactTitle = page.getByTestId('compact-title')
    await expect(title).toBeInViewport()
    await expect(compactTitle).toBeHidden()

    await scrollToSection(page, 'Eggs')

    await expect(title).not.toBeInViewport()
    await expect(compactTitle).toBeVisible()
    await expect(page.getByRole('button', { name: 'Back' })).toBeInViewport({ ratio: 1 })
    await expect(currentChip(page)).toBeInViewport({ ratio: 1 })

    await scrollToSection(page, 'Setup')
    await expect(compactTitle).toBeVisible()
    await page.locator('[data-app-content]').evaluate(el => el.scrollTo(0, 0))
    await expect(title).toBeInViewport()
    await expect(compactTitle).toBeHidden()
  })
})

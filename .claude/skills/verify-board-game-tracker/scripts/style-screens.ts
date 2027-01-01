// The screens and states that `verify styles` records, all on the awkward Library.
// Each starts in a browser of its own. None may store anything, since they run side by side:
// route what would.
import type { Locator, Page } from '@playwright/test'

// `reach` ends by waiting for what only its screen shows, or not getting there goes unnoticed.
export interface Screen {
  name: string
  reach: (page: Page) => Promise<void>
}

const GAME = '/games/1'
const ALL_HIDDEN_GAME = '/games/2'
const EMPTY_GAME = '/games/3'

function button(page: Page, name: string): Locator {
  return page.getByRole('button', { name, exact: true })
}

function heading(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Heading' })
}

function houseRuleText(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Rule' })
}

async function open(page: Page, path: string, ready: Locator): Promise<void> {
  await page.goto(path)
  await ready.first().waitFor()
}

/** GET requests still go through, so the Library itself keeps loading. */
async function failSaves(page: Page): Promise<void> {
  await page.route('**/api/games{,/**}', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fallback()
    }
    else {
      await route.fulfill({
        status: 500,
        json: { error: 'Nope' },
      })
    }
  })
}

async function holdSaves(page: Page): Promise<void> {
  await page.route('**/api/games{,/**}', async (route) => {
    if (route.request().method() === 'GET')
      await route.fallback()
  })
}

async function holdLibrary(page: Page): Promise<void> {
  await page.route('**/api/games', () => {})
}

async function failLibrary(page: Page): Promise<void> {
  await page.route('**/api/games', route => route.fulfill({
    status: 500,
    json: { error: 'Nope' },
  }))
}

async function openLibrary(page: Page): Promise<void> {
  await open(page, '/', page.getByTestId('game-row'))
}

async function openGame(page: Page): Promise<void> {
  await open(page, GAME, button(page, 'Add expansion'))
}

async function openCondensedRules(page: Page): Promise<void> {
  await open(page, `${GAME}/condensed-rules`, page.getByRole('link', { name: 'Edit Setup' }))
}

async function openNewSection(page: Page): Promise<void> {
  await open(page, `${GAME}/condensed-rules/new`, heading(page))
}

async function openSection(page: Page): Promise<void> {
  await open(page, `${GAME}/condensed-rules/1`, button(page, 'Delete section'))
}

async function openArranging(page: Page): Promise<void> {
  await open(page, `${GAME}/condensed-rules/arrange`, button(page, 'Move Setup'))
}

async function openNewHouseRule(page: Page): Promise<void> {
  await open(page, `${GAME}/house-rules/new`, houseRuleText(page))
}

async function openHouseRule(page: Page): Promise<void> {
  await open(page, `${GAME}/house-rules/5`, button(page, 'Delete house rule'))
}

async function openNewGame(page: Page): Promise<void> {
  await open(page, '/games/new', page.getByLabel('Difficulty'))
}

async function openSearch(page: Page): Promise<void> {
  await open(page, '/search', page.getByLabel('Search games'))
}

async function submit(page: Page): Promise<void> {
  await page.locator('button[type=submit]').click()
}

async function openGameActions(page: Page): Promise<void> {
  await openLibrary(page)
  await button(page, 'Quick actions for Everdell').click()
  await button(page, 'Delete game').first().waitFor()
}

async function openExpansionActions(page: Page): Promise<void> {
  await openGame(page)
  await button(page, 'Quick actions for Jagged Earth').click()
  await button(page, 'Rename').waitFor()
}

async function askToDelete(page: Page, label: string, question: string): Promise<void> {
  await page.getByRole('dialog').getByRole('button', { name: label }).first().click()
  await page.getByRole('dialog', { name: question }).waitFor()
}

export const SCREENS: Screen[] = [
  { name: 'library', reach: openLibrary },
  {
    name: 'library-last-opened',
    reach: async (page) => {
      await openGame(page)
      await open(page, '/', page.getByTestId('hero-card'))
    },
  },
  {
    name: 'library-loading',
    reach: async (page) => {
      await openGame(page)
      await holdLibrary(page)
      await open(page, '/', page.getByTestId('hero-card-skeleton'))
    },
  },
  {
    name: 'library-load-failed',
    reach: async (page) => {
      await failLibrary(page)
      await open(page, '/', page.getByTestId('library-load-error'))
    },
  },
  {
    name: 'library-empty',
    reach: async (page) => {
      await page.route('**/api/games', route => route.fulfill({ json: [] }))
      await open(page, '/', page.getByTestId('library-empty'))
    },
  },
  {
    name: 'library-filtered',
    reach: async (page) => {
      await openLibrary(page)
      const chip = page.getByRole('group', { name: 'Filter by Tag' }).getByRole('button', { name: 'Co-op' })
      await chip.click()
      await page.getByTestId('game-row').nth(2).waitFor({ state: 'detached' })
    },
  },
  { name: 'game-actions', reach: openGameActions },
  {
    name: 'game-delete',
    reach: async (page) => {
      await openGameActions(page)
      await askToDelete(page, 'Delete game', 'Delete Everdell?')
    },
  },
  {
    name: 'game-deleting',
    reach: async (page) => {
      await holdSaves(page)
      await openGameActions(page)
      await askToDelete(page, 'Delete game', 'Delete Everdell?')
      await button(page, 'Delete game').click()
      await page.locator('[aria-busy=true]').waitFor()
    },
  },
  {
    name: 'game-delete-failed',
    reach: async (page) => {
      await failSaves(page)
      await openGameActions(page)
      await askToDelete(page, 'Delete game', 'Delete Everdell?')
      await button(page, 'Delete game').click()
      await page.getByText('Couldn\'t delete the Game. Try again.').waitFor()
    },
  },
  {
    name: 'search',
    reach: page => openSearch(page),
  },
  {
    name: 'search-results',
    reach: async (page) => {
      await openSearch(page)
      await page.getByLabel('Search games').fill('earth')
      await page.getByText('Spirit Island').first().waitFor()
    },
  },
  {
    name: 'search-no-match',
    reach: async (page) => {
      await openSearch(page)
      await page.getByLabel('Search games').fill('zzzzzz')
      await button(page, 'Clear search').waitFor()
    },
  },
  { name: 'game-new', reach: openNewGame },
  {
    name: 'game-new-focus',
    reach: async (page) => {
      await openNewGame(page)
      await page.getByLabel('Difficulty').focus()
    },
  },
  {
    name: 'game-new-tags',
    reach: async (page) => {
      await openNewGame(page)
      await page.getByRole('combobox').click()
      await page.getByRole('option', { name: 'Co-op' }).waitFor()
    },
  },
  {
    name: 'game-new-errors',
    reach: async (page) => {
      await openNewGame(page)
      await page.getByLabel('Name', { exact: true }).fill('Everdell')
      await page.getByLabel('Difficulty').fill('9')
      await submit(page)
      await page.getByText('Enter a number from 1 to 5').waitFor()
    },
  },
  {
    name: 'game-new-save-failed',
    reach: async (page) => {
      await failSaves(page)
      await openNewGame(page)
      await page.getByLabel('Name', { exact: true }).fill('Brass')
      await submit(page)
      await page.getByText('Couldn\'t add the Game. Try again.').waitFor()
    },
  },
  {
    name: 'game-added',
    reach: async (page) => {
      await page.route('**/api/games', async (route) => {
        if (route.request().method() === 'GET')
          return route.fallback()
        return route.fulfill({
          status: 201,
          json: {
            id: 5,
            name: 'Brass',
            minPlayers: null,
            maxPlayers: null,
            difficulty: null,
            tags: [],
            expansions: [],
            sections: [],
            houseRules: [],
          },
        })
      })
      await openNewGame(page)
      await page.getByLabel('Name', { exact: true }).fill('Brass')
      await submit(page)
      await page.getByTestId('game-added').waitFor()
    },
  },
  {
    name: 'game-edit',
    reach: page => open(page, `${GAME}/edit`, page.getByTestId('picked-tag')),
  },
  {
    name: 'game-edit-loading',
    reach: async (page) => {
      await holdLibrary(page)
      await open(page, `${GAME}/edit`, page.getByTestId('game-form-skeleton'))
    },
  },
  { name: 'game', reach: openGame },
  {
    name: 'game-empty',
    reach: page => open(page, EMPTY_GAME, page.getByRole('link', { name: 'No condensed rules yet' })),
  },
  {
    name: 'game-loading',
    reach: async (page) => {
      await holdLibrary(page)
      await open(page, GAME, page.getByTestId('game-header-skeleton'))
    },
  },
  {
    name: 'game-load-failed',
    reach: async (page) => {
      await failLibrary(page)
      await open(page, GAME, page.getByText('Couldn\'t load this Game'))
    },
  },
  {
    name: 'game-not-found',
    reach: page => open(page, '/games/999', page.getByText('Game not found')),
  },
  {
    name: 'expansion-new',
    reach: async (page) => {
      await openGame(page)
      await button(page, 'Add expansion').click()
      await page.getByLabel('Expansion name').waitFor()
    },
  },
  {
    name: 'expansion-new-error',
    reach: async (page) => {
      await openGame(page)
      await button(page, 'Add expansion').click()
      await page.getByLabel('Expansion name').fill('Jagged Earth')
      await page.getByLabel('Expansion name').press('Enter')
      await page.getByText('This Game already has this Expansion').waitFor()
    },
  },
  {
    name: 'expansion-new-save-failed',
    reach: async (page) => {
      await failSaves(page)
      await openGame(page)
      await button(page, 'Add expansion').click()
      await page.getByLabel('Expansion name').fill('Nature Incarnate')
      await page.getByLabel('Expansion name').press('Enter')
      await page.getByText('Couldn\'t add the Expansion. Try again.').waitFor()
    },
  },
  { name: 'expansion-actions', reach: openExpansionActions },
  {
    name: 'expansion-delete',
    reach: async (page) => {
      await openExpansionActions(page)
      await askToDelete(page, 'Delete expansion', 'Delete Jagged Earth?')
    },
  },
  {
    name: 'expansion-switch-failed',
    reach: async (page) => {
      await failSaves(page)
      await openGame(page)
      await page.getByRole('switch', { name: 'Jagged Earth', exact: true }).click()
      await page.getByText('Couldn\'t save the switch for Jagged Earth. Try again.').first().waitFor()
    },
  },
  { name: 'rules', reach: openCondensedRules },
  {
    name: 'rules-loading',
    reach: async (page) => {
      await holdLibrary(page)
      await open(page, `${GAME}/condensed-rules`, page.getByText('Loading the Condensed rules'))
    },
  },
  {
    name: 'rules-load-failed',
    reach: async (page) => {
      await failLibrary(page)
      await open(page, `${GAME}/condensed-rules`, page.getByText('Couldn\'t load this Game'))
    },
  },
  {
    name: 'rules-scrolled',
    reach: async (page) => {
      await openCondensedRules(page)
      await page.locator('[data-app-content]').evaluate((content) => {
        content.scrollTop = 900
      })
      await page.locator('nav[aria-label="Sections"] [aria-current=true]', { hasNotText: 'Setup' }).waitFor()
    },
  },
  {
    name: 'rules-start',
    reach: page => open(page, `${EMPTY_GAME}/condensed-rules`, page.getByRole('button', { name: 'Start with sections' })),
  },
  {
    name: 'rules-start-failed',
    reach: async (page) => {
      await failSaves(page)
      await open(page, `${EMPTY_GAME}/condensed-rules`, page.getByRole('button', { name: 'Start with sections' }))
      await page.getByRole('button', { name: 'Start with sections' }).click()
      await page.getByText('Couldn\'t add the Sections. Try again.').waitFor()
    },
  },
  {
    name: 'rules-all-hidden',
    reach: page => open(page, `${ALL_HIDDEN_GAME}/condensed-rules`, page.getByText('Every section is from an expansion that\'s off')),
  },
  { name: 'section-new', reach: openNewSection },
  {
    name: 'section-new-error',
    reach: async (page) => {
      await openNewSection(page)
      await button(page, 'Save').click()
      await page.getByText('Add a heading').first().waitFor()
    },
  },
  {
    name: 'section-new-save-failed',
    reach: async (page) => {
      await failSaves(page)
      await openNewSection(page)
      await heading(page).fill('Battle')
      await button(page, 'Save').click()
      await button(page, 'Try again').waitFor()
    },
  },
  { name: 'section-edit', reach: openSection },
  {
    name: 'section-edit-list',
    reach: page => open(page, `${GAME}/condensed-rules/7`, page.getByRole('textbox', { name: 'Text' }).getByText('Pay 1 food')),
  },
  {
    name: 'section-saving',
    reach: async (page) => {
      await holdSaves(page)
      await openSection(page)
      await heading(page).fill('Battle')
      await button(page, 'Save').click()
      await page.locator('button[type=submit]:disabled').waitFor()
    },
  },
  {
    name: 'section-save-failed',
    reach: async (page) => {
      await failSaves(page)
      await openSection(page)
      await heading(page).fill('Battle')
      await button(page, 'Save').click()
      await button(page, 'Try again').waitFor()
    },
  },
  {
    name: 'section-leave',
    reach: async (page) => {
      await openSection(page)
      await heading(page).fill('Battle')
      await button(page, 'Cancel').click()
      await page.getByRole('dialog', { name: 'Leave without saving?' }).waitFor()
    },
  },
  {
    name: 'section-delete',
    reach: async (page) => {
      await openSection(page)
      await button(page, 'Delete section').click()
      await page.getByRole('dialog', { name: 'Delete Setup?' }).waitFor()
    },
  },
  {
    name: 'section-not-found',
    reach: page => open(page, `${GAME}/condensed-rules/999`, page.getByText('Section not found')),
  },
  {
    name: 'section-loading',
    reach: async (page) => {
      await holdLibrary(page)
      await open(page, `${GAME}/condensed-rules/1`, page.getByTestId('game-form-skeleton'))
    },
  },
  {
    name: 'section-load-failed',
    reach: async (page) => {
      await failLibrary(page)
      await open(page, `${GAME}/condensed-rules/1`, page.getByText('Couldn\'t load this Game'))
    },
  },
  {
    name: 'section-game-not-found',
    reach: page => open(page, '/games/999/condensed-rules/1', page.getByText('Game not found')),
  },
  { name: 'arrange', reach: openArranging },
  {
    name: 'arrange-save-failed',
    reach: async (page) => {
      await failSaves(page)
      await openArranging(page)
      await button(page, 'Move Setup').press('ArrowDown')
      await button(page, 'Done').click()
      await page.getByText('Couldn\'t save the order.').waitFor()
    },
  },
  {
    name: 'arrange-empty',
    reach: page => open(page, `${EMPTY_GAME}/condensed-rules/arrange`, page.getByText('No sections yet')),
  },
  {
    name: 'arrange-leave',
    reach: async (page) => {
      await openArranging(page)
      await button(page, 'Move Setup').press('ArrowDown')
      await button(page, 'Cancel').click()
      await page.getByRole('dialog', { name: 'Leave without saving?' }).waitFor()
    },
  },
  {
    name: 'house-rules',
    reach: page => open(page, `${GAME}/house-rules`, page.getByTestId('house-rule-text')),
  },
  {
    name: 'house-rules-loading',
    reach: async (page) => {
      await holdLibrary(page)
      await open(page, `${GAME}/house-rules`, page.getByText('Loading the House rules'))
    },
  },
  {
    name: 'house-rules-empty',
    reach: page => open(page, `${EMPTY_GAME}/house-rules`, page.getByRole('link', { name: 'Add your first rule' })),
  },
  { name: 'house-rule-new', reach: openNewHouseRule },
  {
    name: 'house-rule-new-error',
    reach: async (page) => {
      await openNewHouseRule(page)
      await button(page, 'Save').click()
      await page.getByText('Write your rule first.').waitFor()
    },
  },
  { name: 'house-rule-edit', reach: openHouseRule },
  {
    name: 'house-rule-writing',
    reach: async (page) => {
      await openHouseRule(page)
      await houseRuleText(page).click()
      await page.getByRole('toolbar', { name: 'Formatting' }).waitFor()
    },
  },
  {
    name: 'house-rule-leave',
    reach: async (page) => {
      await openHouseRule(page)
      await houseRuleText(page).fill('No snacks.')
      await button(page, 'Cancel').click()
      await page.getByRole('dialog', { name: 'Leave without saving?' }).waitFor()
    },
  },
  {
    name: 'house-rule-delete',
    reach: async (page) => {
      await openHouseRule(page)
      await button(page, 'Delete house rule').click()
      await page.getByRole('dialog', { name: 'Delete this house rule?' }).waitFor()
    },
  },
  {
    name: 'house-rule-not-found',
    reach: page => open(page, `${GAME}/house-rules/999`, page.getByText('House rule not found')),
  },
]

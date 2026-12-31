import { specOnlyTests } from './spec-only-tests'
import { testRule } from './test-utils/test-rule'

testRule('spec-only-tests', specOnlyTests, {
  ts: {
    allowed: [
      `describe('GameRow', () => {\n  it('shows the name', () => {\n    const row = mountGameRow()\n    expect(row.text()).toBe('Azul')\n  })\n})`,
      'const push = vi.fn()',
      'const push = vi.fn().mockResolvedValue(undefined)',
      'const { push } = vi.hoisted(() => ({ push: vi.fn() }))',
      `describe('GameRow', () => {\n  let row: VueWrapper\n  beforeEach(() => {\n    const game = createGame()\n    row = mountGameRow(game)\n  })\n})`,
      `it.each(['hero', 'row'])('shows the %s size', (size) => {\n  const tile = mountTile(size)\n})`,
      `test('adds a Game', async ({ page }) => {\n  const name = page.getByLabel('Name')\n})`,
      `test.describe.serial('Library', () => {\n  test('adds a Game', async ({ page }) => {\n    const name = page.getByLabel('Name')\n  })\n})`,
      `test.skip('adds a Game', async ({ page }) => {\n  const name = page.getByLabel('Name')\n})`,
    ],
    reported: [
      'function mountGameRow() { return mount(GameRow) }',
      `it('shows the name', () => {\n  function mountGameRow() { return mount(GameRow) }\n})`,
      'const mountGameRow = () => mount(GameRow)',
      `const GAME = { id: 1, name: 'Azul' }`,
      'const game = createGame()',
      `describe('GameRow', () => {\n  const game = createGame()\n})`,
      `describe.each(['hero', 'row'])('%s', () => {\n  const game = createGame()\n})`,
      `test.describe('Library', () => {\n  const name = 'Azul'\n})`,
      `test.describe.serial('Library', () => {\n  const name = 'Azul'\n})`,
      `describe.skip('GameRow', () => {\n  const game = createGame()\n})`,
      'class LibraryPage {}',
      'export class LibraryPage {}',
    ],
  },
})

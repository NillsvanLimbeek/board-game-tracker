import { openAddPage } from './utils/add-game'
import { askToDelete, confirmDelete } from './utils/quick-actions'
import { chips, createGame, enterTag, pickedTags, tagNamesByGame } from './utils/tags'
import { expect, test } from './utils/test'

test.describe('Tags in the games API', () => {
  test('creates a Game with new Tags and lists it with them', async ({ request }) => {
    const response = await request.post('/api/games', {
      data: {
        name: 'Spirit Island',
        tags: ['  Solo ', 'Co-op'],
      },
    })

    expect(response.status()).toBe(201)
    const created = await response.json()
    expect(created).toEqual({
      id: 1,
      name: 'Spirit Island',
      minPlayers: null,
      maxPlayers: null,
      difficulty: null,
      tags: [
        {
          id: expect.any(Number),
          name: 'Co-op',
        },
        {
          id: expect.any(Number),
          name: 'Solo',
        },
      ],
      expansions: [],
      sections: [],
      houseRules: [],
    })
    expect(await (await request.get('/api/games')).json()).toEqual([created])
  })

  test('reuses a Tag whose name differs only in case', async ({ request }) => {
    await createGame(request, {
      name: 'Spirit Island',
      tags: ['Co-op'],
    })
    await createGame(request, {
      name: 'Hanabi',
      tags: ['CO-OP', 'Cards', 'cards'],
    })

    const [spiritIsland, hanabi] = await (await request.get('/api/games')).json()
    expect(hanabi.tags).toEqual([
      {
        id: expect.any(Number),
        name: 'Cards',
      },
      spiritIsland.tags[0],
    ])
  })

  test('leaves the Tags alone when the name is already taken', async ({ request }) => {
    await createGame(request, {
      name: 'Cascadia',
      tags: ['Tiles'],
    })

    const response = await request.post('/api/games', {
      data: {
        name: 'CASCADIA',
        tags: ['Solo'],
      },
    })

    expect(response.status()).toBe(409)
    expect(await tagNamesByGame(request)).toEqual({
      Cascadia: ['Tiles'],
    })
  })

  test('rejects a blank Tag with 400', async ({ request }) => {
    const response = await request.post('/api/games', {
      data: {
        name: 'Cascadia',
        tags: ['  '],
      },
    })

    expect(response.status()).toBe(400)
    expect(await response.json()).toEqual({
      error: expect.any(String),
    })
  })

  test('deletes a Tag along with the last Game carrying it, freeing its name for a new spelling', async ({ request }) => {
    await createGame(request, {
      name: 'Spirit Island',
      tags: ['Co-op', 'Solo'],
    })
    await createGame(request, {
      name: 'Hanabi',
      tags: ['Co-op'],
    })

    expect((await request.delete('/api/games/1')).status()).toBe(204)

    expect(await tagNamesByGame(request)).toEqual({
      Hanabi: ['Co-op'],
    })
    await createGame(request, {
      name: 'Wingspan',
      tags: ['SOLO', 'CO-OP'],
    })
    expect(await tagNamesByGame(request)).toEqual({
      Hanabi: ['Co-op'],
      Wingspan: ['Co-op', 'SOLO'],
    })
  })
})

test.describe('Tags in the app', () => {
  test('creates Tags while adding a Game, and filters the Library by them', async ({ page, request }) => {
    await createGame(request, {
      name: 'Hanabi',
      tags: ['Co-op', 'Co-op campaign'],
    })
    await createGame(request, { name: 'Cascadia' })
    await openAddPage(page)

    await page.getByLabel('Name').fill('Spirit Island')
    const existingTagInAnotherCase = 'co-op'
    const newTagWithinAnExistingName = 'Campaign '
    await enterTag(page, 'Solo')
    await enterTag(page, existingTagInAnotherCase)
    await enterTag(page, newTagWithinAnExistingName)
    await expect(pickedTags(page)).toHaveText(['Solo', 'Co-op', 'Campaign'])
    await page.getByRole('button', { name: 'Add to library' }).click()
    await page.getByRole('button', { name: 'Back to the library' }).click()

    expect((await tagNamesByGame(request))['Spirit Island']).toEqual(['Campaign', 'Co-op', 'Solo'])
    await expect(chips(page)).toHaveText([
      'All',
      /^\s*Campaign\s*1$/,
      /^\s*Co-op\s*2$/,
      /^\s*Co-op campaign\s*1$/,
      /^\s*Solo\s*1$/,
    ])
    await expect(page.getByTestId('library-count')).toHaveText('3 games')

    await chips(page).filter({ hasText: /Co-op\s*2/ }).click()
    await expect(page.getByTestId('game-name')).toHaveText(['Hanabi', 'Spirit Island'])
    await expect(page.getByTestId('library-count')).toHaveText('2 games')

    await chips(page).filter({ hasText: 'All' }).click()
    await expect(page.getByTestId('game-name')).toHaveText(['Cascadia', 'Hanabi', 'Spirit Island'])
  })

  test('picks existing Tags from the list, and takes one off again', async ({ page, request }) => {
    await createGame(request, {
      name: 'Hanabi',
      tags: ['Co-op', 'Cards'],
    })
    await openAddPage(page)

    await page.getByLabel('Name').fill('Spirit Island')
    await page.getByRole('combobox', { name: 'Tags' }).click()
    await expect(page.getByRole('option')).toHaveText(['Cards', 'Co-op'])
    await page.getByRole('option', { name: 'Cards' }).click()
    await expect(page.getByRole('option')).toHaveText(['Co-op'])
    await page.getByRole('option', { name: 'Co-op' }).click()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Cards' }).click()

    await expect(pickedTags(page)).toHaveText(['Co-op'])
    await page.getByRole('button', { name: 'Add to library' }).click()
    await expect(page.getByTestId('game-added')).toBeVisible()
    expect((await tagNamesByGame(request))['Spirit Island']).toEqual(['Co-op'])
  })

  test('adds a Tag only once, ignoring case', async ({ page }) => {
    await page.goto('/games/new')

    await enterTag(page, 'Solo')
    await enterTag(page, 'SOLO')

    await expect(pickedTags(page)).toHaveText(['Solo'])
    await expect(page).toHaveURL('/games/new')
  })

  test('leaves the existing Tags alone when enter is pressed without a name', async ({ page, request }) => {
    await createGame(request, {
      name: 'Hanabi',
      tags: ['Campaign'],
    })
    await openAddPage(page)

    await enterTag(page, 'Solo')
    await page.keyboard.press('Enter')
    await expect(pickedTags(page)).toHaveText(['Solo'])

    await page.keyboard.type('x')
    await expect(page.getByRole('option')).toHaveText(['Create "x"'])
    await page.keyboard.press('Backspace')
    await expect(page.getByRole('option')).toHaveCount(0)
    await page.keyboard.press('Enter')
    await expect(pickedTags(page)).toHaveText(['Solo'])
  })

  test('keeps a typed Tag in the field when leaving it, and includes it when saving', async ({ page, request }) => {
    await createGame(request, {
      name: 'Hanabi',
      tags: ['Co-op'],
    })
    await openAddPage(page)

    await enterTag(page, 'Solo')
    const field = page.getByRole('combobox', { name: 'Tags' })
    await field.pressSequentially('co-op ')
    await page.getByLabel('Name').click()
    await expect(page.getByRole('option')).toHaveCount(0)
    await expect(field).toHaveValue('co-op ')
    await page.getByLabel('Name').fill('Spirit Island')
    await page.getByRole('button', { name: 'Add to library' }).click()

    await expect(page.getByTestId('game-added')).toBeVisible()
    expect((await tagNamesByGame(request))['Spirit Island']).toEqual(['Co-op', 'Solo'])
  })

  test('includes the typed Tag when saving straight from the Tags field', async ({ page, request }) => {
    await page.goto('/games/new')

    await page.getByLabel('Name').fill('Spirit Island')
    await page.getByRole('combobox', { name: 'Tags' }).pressSequentially('Solo')
    await page.getByRole('button', { name: 'Add to library' }).click()

    await expect(page.getByTestId('game-added')).toBeVisible()
    expect(await tagNamesByGame(request)).toEqual({
      'Spirit Island': ['Solo'],
    })
  })

  test('drops the chip of a Tag once its last Game is deleted', async ({ page, request }) => {
    await createGame(request, {
      name: 'Cascadia',
      tags: ['Tiles'],
    })
    await createGame(request, {
      name: 'Hanabi',
      tags: ['Co-op'],
    })
    await page.goto('/')
    await chips(page).filter({ hasText: 'Tiles' }).click()

    await askToDelete(page, 'Cascadia')
    await confirmDelete(page)

    await expect(chips(page)).toHaveText(['All', /^\s*Co-op\s*1$/])
    await expect(page.getByTestId('game-name')).toHaveText(['Hanabi'])
    expect(await tagNamesByGame(request)).toEqual({
      Hanabi: ['Co-op'],
    })
  })
})

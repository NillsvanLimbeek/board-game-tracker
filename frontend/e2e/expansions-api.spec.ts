import { createExpansion } from './utils/expansions'
import { readGame } from './utils/games'
import { expect, test } from './utils/test'

test.use({
  library: ['Brass', 'Cascadia'],
})

test.describe('POST /api/games/:id/expansions', () => {
  test('adds an active Expansion with a trimmed name, last in the Game\'s list', async ({ request }) => {
    const first = await createExpansion(request, 2, 'Rivers')
    const second = await createExpansion(request, 2, '  Landmarks ')

    expect(second).toEqual({
      id: expect.any(Number),
      name: 'Landmarks',
      active: true,
    })
    expect((await readGame(request, 2))?.expansions).toEqual([first, second])
    expect((await readGame(request, 1))?.expansions).toEqual([])
  })

  test('answers 409 for a name the Game already has, ignoring case, which another Game can use', async ({ request }) => {
    await createExpansion(request, 2, 'Landmarks')

    const response = await request.post('/api/games/2/expansions', {
      data: { name: 'LANDMARKS' },
    })

    expect(response.status()).toBe(409)
    expect(await response.json()).toEqual({
      error: expect.any(String),
    })
    expect((await readGame(request, 2))?.expansions).toHaveLength(1)
    await createExpansion(request, 1, 'landmarks')
  })

  for (const data of [
    {},
    { name: '  ' },
    { name: 3 },
  ]) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const response = await request.post('/api/games/2/expansions', { data })

      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
    })
  }

  for (const id of ['99', 'cascadia']) {
    test(`answers 404 for the unknown Game ${id}`, async ({ request }) => {
      const response = await request.post(`/api/games/${id}/expansions`, {
        data: { name: 'Landmarks' },
      })

      expect(response.status()).toBe(404)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
    })
  }
})

test.describe('PATCH /api/games/:gameId/expansions/:id', () => {
  test('switches and renames separately, each leaving the other as it was', async ({ request }) => {
    const { id } = await createExpansion(request, 2, 'Landmarks')

    const switched = await request.patch(`/api/games/2/expansions/${id}`, {
      data: { active: false },
    })
    expect(switched.status()).toBe(200)
    expect(await switched.json()).toEqual({ id, name: 'Landmarks', active: false })

    const renamed = await request.patch(`/api/games/2/expansions/${id}`, {
      data: { name: ' LandMarks ' },
    })
    expect(renamed.status()).toBe(200)
    expect(await renamed.json()).toEqual({ id, name: 'LandMarks', active: false })
    expect((await readGame(request, 2))?.expansions).toEqual([
      { id, name: 'LandMarks', active: false },
    ])
  })

  test('answers 409 for the name of another Expansion of the Game', async ({ request }) => {
    const landmarks = await createExpansion(request, 2, 'Landmarks')
    const rivers = await createExpansion(request, 2, 'Rivers')

    const response = await request.patch(`/api/games/2/expansions/${rivers.id}`, {
      data: { name: 'landmarks' },
    })

    expect(response.status()).toBe(409)
    expect((await readGame(request, 2))?.expansions).toEqual([landmarks, rivers])
  })

  for (const data of [
    {},
    { name: '' },
    { active: 'yes' },
  ]) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const { id } = await createExpansion(request, 2, 'Landmarks')

      const response = await request.patch(`/api/games/2/expansions/${id}`, { data })

      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
    })
  }
})

test('answers 404 for changing or deleting an unknown Expansion, or one of another Game', async ({ request }) => {
  const landmarks = await createExpansion(request, 2, 'Landmarks')

  for (const url of ['/api/games/2/expansions/99', `/api/games/1/expansions/${landmarks.id}`]) {
    const changed = await request.patch(url, {
      data: { active: false },
    })
    const deleted = await request.delete(url)

    for (const response of [changed, deleted]) {
      expect(response.status()).toBe(404)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
    }
  }
  expect((await readGame(request, 2))?.expansions).toEqual([landmarks])
})

test('deletes an Expansion with 204, leaving the others', async ({ request }) => {
  const landmarks = await createExpansion(request, 2, 'Landmarks')
  const rivers = await createExpansion(request, 2, 'Rivers')

  const response = await request.delete(`/api/games/2/expansions/${landmarks.id}`)

  expect(response.status()).toBe(204)
  expect((await readGame(request, 2))?.expansions).toEqual([rivers])
})

test('keeps a Game\'s Expansions when it is edited, and deletes them along with it', async ({ request }) => {
  const landmarks = await createExpansion(request, 2, 'Landmarks')

  const updated = await request.put('/api/games/2', {
    data: {
      name: 'Cascadia!',
      minPlayers: null,
      maxPlayers: null,
      difficulty: null,
      tags: [],
    },
  })
  expect(await updated.json()).toMatchObject({
    expansions: [landmarks],
  })
  expect((await readGame(request, 2))?.expansions).toEqual([landmarks])

  await request.delete('/api/games/2')

  const changed = await request.patch(`/api/games/2/expansions/${landmarks.id}`, {
    data: { active: false },
  })
  expect(changed.status()).toBe(404)
})

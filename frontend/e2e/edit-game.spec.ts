import { createGame, tagNamesByGame } from './utils/tags'
import { expect, test } from './utils/test'

test.describe('PUT /api/games/:id', () => {
  test.use({
    library: ['Brass', 'Cascadia'],
  })

  test('replaces the Game\'s fields and returns the updated Game, leaving the others', async ({ request }) => {
    const response = await request.put('/api/games/2', {
      data: {
        name: '  Cascadia Landmarks ',
        difficulty: 1.85,
        tags: ['Tiles', 'Solo'],
      },
    })

    expect(response.status()).toBe(200)
    const updated = await response.json()
    expect(updated).toEqual({
      id: 2,
      name: 'Cascadia Landmarks',
      difficulty: 1.85,
      tags: [
        {
          id: expect.any(Number),
          name: 'Solo',
        },
        {
          id: expect.any(Number),
          name: 'Tiles',
        },
      ],
    })
    expect(await (await request.get('/api/games')).json()).toEqual([
      {
        id: 1,
        name: 'Brass',
        difficulty: null,
        tags: [],
      },
      updated,
    ])
  })

  test('clears the Difficulty and the Tags', async ({ request }) => {
    await createGame(request, {
      name: 'Hanabi',
      difficulty: 1.7,
      tags: ['Co-op'],
    })

    const response = await request.put('/api/games/3', {
      data: {
        name: 'Hanabi',
        difficulty: null,
        tags: [],
      },
    })

    expect(await response.json()).toEqual({
      id: 3,
      name: 'Hanabi',
      difficulty: null,
      tags: [],
    })
  })

  test('keeps the Tags other Games carry, and deletes those nobody carries any more', async ({ request }) => {
    await createGame(request, {
      name: 'Hanabi',
      tags: ['Co-op'],
    })
    await createGame(request, {
      name: 'Spirit Island',
      tags: ['Co-op', 'solo'],
    })

    await request.put('/api/games/4', {
      data: {
        name: 'Spirit Island',
        difficulty: null,
        tags: ['CO-OP', 'Campaign'],
      },
    })
    await request.put('/api/games/1', {
      data: {
        name: 'Brass',
        difficulty: null,
        tags: ['SOLO'],
      },
    })

    expect(await tagNamesByGame(request)).toEqual({
      'Brass': ['SOLO'],
      'Cascadia': [],
      'Hanabi': ['Co-op'],
      'Spirit Island': ['Campaign', 'Co-op'],
    })
  })

  test('changes only the case of the name', async ({ request }) => {
    const response = await request.put('/api/games/2', {
      data: {
        name: 'CASCADIA',
        difficulty: null,
        tags: [],
      },
    })

    expect(response.status()).toBe(200)
    expect(await response.json()).toMatchObject({ name: 'CASCADIA' })
  })

  test('rejects a name another Game has, ignoring case, with 409, changing nothing', async ({ request }) => {
    const response = await request.put('/api/games/2', {
      data: {
        name: 'BRASS',
        difficulty: 3,
        tags: ['Solo'],
      },
    })

    expect(response.status()).toBe(409)
    expect(await response.json()).toEqual({
      error: expect.any(String),
    })
    expect(await tagNamesByGame(request)).toEqual({
      Brass: [],
      Cascadia: [],
    })
  })

  for (const id of ['99', 'cascadia']) {
    test(`answers 404 for the unknown id ${id}`, async ({ request }) => {
      const response = await request.put(`/api/games/${id}`, {
        data: {
          name: 'Wingspan',
          difficulty: null,
          tags: ['Birds'],
        },
      })

      expect(response.status()).toBe(404)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
      expect(await tagNamesByGame(request)).toEqual({
        Brass: [],
        Cascadia: [],
      })
    })
  }

  for (const [description, data] of [
    [
      'a blank name',
      { name: '   ', difficulty: null, tags: [] },
    ],
    [
      'a Difficulty above 5',
      { name: 'Cascadia', difficulty: 5.5, tags: [] },
    ],
    [
      'a blank Tag',
      {
        name: 'Cascadia',
        difficulty: null,
        tags: ['  '],
      },
    ],
    [
      'only part of the form',
      { name: 'Cascadia' },
    ],
  ] as const) {
    test(`rejects ${description} with 400`, async ({ request }) => {
      const response = await request.put('/api/games/2', { data })

      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
    })
  }
})

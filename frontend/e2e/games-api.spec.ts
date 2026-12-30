import { createGame, tagNamesByGame } from './utils/tags'
import { expect, test } from './utils/test'

test.describe('POST /api/games', () => {
  test.use({
    library: ['Cascadia'],
  })

  test('creates a Game with a trimmed name and returns it with 201', async ({ request }) => {
    const response = await request.post('/api/games', {
      data: {
        name: '  Wingspan  ',
        minPlayers: 1,
        maxPlayers: 5,
        difficulty: 2.45,
      },
    })

    expect(response.status()).toBe(201)
    expect(await response.json()).toEqual({
      id: 2,
      name: 'Wingspan',
      minPlayers: 1,
      maxPlayers: 5,
      difficulty: 2.45,
      tags: [],
      expansions: [],
      sections: [],
      houseRules: [],
    })
  })

  test('rejects a name already taken, ignoring case, with 409', async ({ request }) => {
    const response = await request.post('/api/games', {
      data: { name: 'CASCADIA' },
    })

    expect(response.status()).toBe(409)
    expect(await response.json()).toEqual({
      error: expect.any(String),
    })
  })

  for (const [description, data] of [
    [
      'a blank name',
      { name: '   ' },
    ],
    [
      'a missing name',
      { difficulty: 2 },
    ],
    [
      'a Difficulty below 1',
      { name: 'Wingspan', difficulty: 0.5 },
    ],
    [
      'a Difficulty with three decimals',
      { name: 'Wingspan', difficulty: 2.345 },
    ],
    [
      'a maximum below the minimum',
      { name: 'Wingspan', minPlayers: 4, maxPlayers: 2 },
    ],
    [
      'fewer than 1 player',
      { name: 'Wingspan', minPlayers: 0, maxPlayers: 4 },
    ],
    [
      'a player count with a decimal',
      { name: 'Wingspan', minPlayers: 1, maxPlayers: 2.5 },
    ],
    [
      'a player count too large to store exactly',
      { name: 'Wingspan', minPlayers: 1, maxPlayers: 1e22 },
    ],
    [
      'only a minimum player count',
      { name: 'Wingspan', minPlayers: 1 },
    ],
    [
      'only a maximum player count',
      { name: 'Wingspan', maxPlayers: 4 },
    ],
  ] as const) {
    test(`rejects ${description} with 400`, async ({ request }) => {
      const response = await request.post('/api/games', { data })

      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
    })
  }

  test('rejects a malformed body with 400', async ({ request }) => {
    const response = await request.post('/api/games', {
      headers: { 'content-type': 'application/json' },
      data: '{"name": ',
    })

    expect(response.status()).toBe(400)
    expect(await response.json()).toEqual({
      error: expect.any(String),
    })
  })
})

test.describe('PUT /api/games/:id', () => {
  test.use({
    library: ['Brass', 'Cascadia'],
  })

  test('replaces the Game\'s fields and returns the updated Game, leaving the others', async ({ request }) => {
    const response = await request.put('/api/games/2', {
      data: {
        name: '  Cascadia Landmarks ',
        minPlayers: null,
        maxPlayers: null,
        difficulty: 1.85,
        tags: ['Tiles', 'Solo'],
      },
    })

    expect(response.status()).toBe(200)
    const updated = await response.json()
    expect(updated).toEqual({
      id: 2,
      name: 'Cascadia Landmarks',
      minPlayers: null,
      maxPlayers: null,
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
      expansions: [],
      sections: [],
      houseRules: [],
    })
    expect(await (await request.get('/api/games')).json()).toEqual([
      {
        id: 1,
        name: 'Brass',
        minPlayers: null,
        maxPlayers: null,
        difficulty: null,
        tags: [],
        expansions: [],
        sections: [],
        houseRules: [],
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
        minPlayers: null,
        maxPlayers: null,
        difficulty: null,
        tags: [],
      },
    })

    expect(await response.json()).toEqual({
      id: 3,
      name: 'Hanabi',
      minPlayers: null,
      maxPlayers: null,
      difficulty: null,
      tags: [],
      expansions: [],
      sections: [],
      houseRules: [],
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
        minPlayers: null,
        maxPlayers: null,
        difficulty: null,
        tags: ['CO-OP', 'Campaign'],
      },
    })
    await request.put('/api/games/1', {
      data: {
        name: 'Brass',
        minPlayers: null,
        maxPlayers: null,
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
        minPlayers: null,
        maxPlayers: null,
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
        minPlayers: null,
        maxPlayers: null,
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
          minPlayers: null,
          maxPlayers: null,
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
      {
        name: '   ',
        minPlayers: null,
        maxPlayers: null,
        difficulty: null,
        tags: [],
      },
    ],
    [
      'a Difficulty above 5',
      {
        name: 'Cascadia',
        minPlayers: null,
        maxPlayers: null,
        difficulty: 5.5,
        tags: [],
      },
    ],
    [
      'a maximum below the minimum',
      {
        name: 'Cascadia',
        minPlayers: 4,
        maxPlayers: 2,
        difficulty: null,
        tags: [],
      },
    ],
    [
      'only one end of the player count',
      {
        name: 'Cascadia',
        minPlayers: null,
        maxPlayers: 4,
        difficulty: null,
        tags: [],
      },
    ],
    [
      'a body without the player count',
      { name: 'Cascadia', difficulty: null, tags: [] },
    ],
    [
      'a blank Tag',
      {
        name: 'Cascadia',
        minPlayers: null,
        maxPlayers: null,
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

test.describe('DELETE /api/games/:id', () => {
  test.use({
    library: ['Brass', 'Cascadia'],
  })

  test('deletes the Game with 204, leaving the others', async ({ request }) => {
    const response = await request.delete('/api/games/1')

    expect(response.status()).toBe(204)
    expect(await (await request.get('/api/games')).json()).toEqual([
      {
        id: 2,
        name: 'Cascadia',
        minPlayers: null,
        maxPlayers: null,
        difficulty: null,
        tags: [],
        expansions: [],
        sections: [],
        houseRules: [],
      },
    ])
  })

  for (const id of ['99', 'cascadia']) {
    test(`answers 404 for the unknown id ${id}`, async ({ request }) => {
      const response = await request.delete(`/api/games/${id}`)

      expect(response.status()).toBe(404)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
      expect(await (await request.get('/api/games')).json()).toHaveLength(2)
    })
  }
})

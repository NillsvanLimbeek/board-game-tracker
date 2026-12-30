import { createGame, tagNamesByGame } from './utils/tags'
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

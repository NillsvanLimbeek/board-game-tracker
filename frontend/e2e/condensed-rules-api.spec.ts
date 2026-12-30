import { createSection, INVALID_SECTIONS, orderSections, startCondensedRules } from './utils/condensed-rules'
import { createExpansion } from './utils/expansions'
import { readGame } from './utils/games'
import { expect, test } from './utils/test'

test.use({
  library: ['Brass', 'Cascadia'],
})

test.describe('POST /api/games/:id/condensed-rules', () => {
  test('adds a Section without text per heading, in the given order', async ({ request }) => {
    const sections = await startCondensedRules(request, 2, ['Setup', ' A turn ', 'End'])

    expect(sections).toEqual([
      {
        id: expect.any(Number),
        heading: 'Setup',
        text: '',
        expansionId: null,
      },
      {
        id: expect.any(Number),
        heading: 'A turn',
        text: '',
        expansionId: null,
      },
      {
        id: expect.any(Number),
        heading: 'End',
        text: '',
        expansionId: null,
      },
    ])
    expect((await readGame(request, 2))?.sections).toEqual(sections)
    expect((await readGame(request, 1))?.sections).toEqual([])
  })

  test('answers 409 for a Game that already has Condensed rules, leaving them as they were', async ({ request }) => {
    const sections = await startCondensedRules(request, 2, ['Setup'])

    const response = await request.post('/api/games/2/condensed-rules', {
      data: {
        headings: ['Setup', 'End'],
      },
    })

    expect(response.status()).toBe(409)
    expect(await response.json()).toEqual({
      error: expect.any(String),
    })
    expect((await readGame(request, 2))?.sections).toEqual(sections)
  })

  for (const data of [
    {},
    { headings: [] },
    {
      headings: ['Setup', '  '],
    },
  ]) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const response = await request.post('/api/games/2/condensed-rules', { data })

      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
      expect((await readGame(request, 2))?.sections).toEqual([])
    })
  }

  for (const id of ['99', 'cascadia']) {
    test(`answers 404 for the unknown Game ${id}`, async ({ request }) => {
      const response = await request.post(`/api/games/${id}/condensed-rules`, {
        data: {
          headings: ['Setup'],
        },
      })

      expect(response.status()).toBe(404)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
    })
  }
})

test('keeps a Game\'s Sections when it is edited, and deletes them along with it', async ({ request }) => {
  const sections = await startCondensedRules(request, 2, ['Setup', 'End'])

  const updated = await request.put('/api/games/2', {
    data: {
      name: 'Cascadia!',
      minPlayers: null,
      maxPlayers: null,
      difficulty: null,
      tags: [],
    },
  })
  expect(await updated.json()).toMatchObject({ sections })
  expect((await readGame(request, 2))?.sections).toEqual(sections)

  const deleted = await request.delete('/api/games/2')

  expect(deleted.status()).toBe(204)
  expect(await readGame(request, 2)).toBeUndefined()
})

test.describe('POST /api/games/:id/sections', () => {
  test('adds a Section at the end', async ({ request }) => {
    const [setup] = await startCondensedRules(request, 2, ['Setup'])

    const response = await request.post('/api/games/2/sections', {
      data: {
        heading: ' Scoring ',
        text: 'Count **habitats**.',
        expansionId: null,
      },
    })

    expect(response.status()).toBe(201)
    const added = await response.json()
    expect(added).toEqual({
      id: expect.any(Number),
      heading: 'Scoring',
      text: 'Count **habitats**.',
      expansionId: null,
    })
    expect((await readGame(request, 2))?.sections).toEqual([setup, added])
  })

  test('adds the first Section of a Game without Condensed rules', async ({ request }) => {
    const added = await createSection(request, 2, { heading: 'Setup', text: '' })

    expect((await readGame(request, 2))?.sections).toEqual([added])
    expect((await readGame(request, 1))?.sections).toEqual([])
  })

  for (const data of INVALID_SECTIONS) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const response = await request.post('/api/games/2/sections', { data })

      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
      expect((await readGame(request, 2))?.sections).toEqual([])
    })
  }

  test('answers 404 for an unknown Game', async ({ request }) => {
    const response = await request.post('/api/games/99/sections', {
      data: { heading: 'Setup', text: '', expansionId: null },
    })

    expect(response.status()).toBe(404)
  })
})

test.describe('PUT /api/games/:gameId/sections/:id', () => {
  test('changes a Section\'s heading and text, keeping its place', async ({ request }) => {
    const [setup, end] = await startCondensedRules(request, 2, ['Setup', 'End'])

    const response = await request.put(`/api/games/2/sections/${setup!.id}`, {
      data: {
        heading: ' Getting ready ',
        text: '- Deal tiles',
        expansionId: null,
      },
    })

    expect(response.status()).toBe(200)
    const updated = {
      id: setup!.id,
      heading: 'Getting ready',
      text: '- Deal tiles',
      expansionId: null,
    }
    expect(await response.json()).toEqual(updated)
    expect((await readGame(request, 2))?.sections).toEqual([updated, end])
  })

  for (const data of INVALID_SECTIONS) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const sections = await startCondensedRules(request, 2, ['Setup'])

      const response = await request.put(`/api/games/2/sections/${sections[0]!.id}`, { data })

      expect(response.status()).toBe(400)
      expect((await readGame(request, 2))?.sections).toEqual(sections)
    })
  }

  test('answers 404 for an unknown Section, also when it\'s another Game\'s', async ({ request }) => {
    const sections = await startCondensedRules(request, 2, ['Setup'])

    for (const path of ['2/sections/999', `1/sections/${sections[0]!.id}`]) {
      const response = await request.put(`/api/games/${path}`, {
        data: { heading: 'End', text: '', expansionId: null },
      })
      expect(response.status()).toBe(404)
    }
    expect((await readGame(request, 2))?.sections).toEqual(sections)
  })
})

test.describe('DELETE /api/games/:gameId/sections/:id', () => {
  test('deletes the Section with 204, leaving the others', async ({ request }) => {
    const [setup, turn, end] = await startCondensedRules(request, 2, ['Setup', 'A turn', 'End'])

    const response = await request.delete(`/api/games/2/sections/${turn!.id}`)

    expect(response.status()).toBe(204)
    expect((await readGame(request, 2))?.sections).toEqual([setup, end])
  })

  test('answers 404 for an unknown Section, also when it\'s another Game\'s', async ({ request }) => {
    const sections = await startCondensedRules(request, 2, ['Setup'])

    for (const path of ['2/sections/999', `1/sections/${sections[0]!.id}`]) {
      const response = await request.delete(`/api/games/${path}`)
      expect(response.status()).toBe(404)
      expect(await response.json()).toEqual({ error: 'This Section does not exist' })
    }
    expect((await readGame(request, 2))?.sections).toEqual(sections)
  })
})

test.describe('a Section\'s Expansion', () => {
  test('is set when adding a Section, and can be changed or removed', async ({ request }) => {
    const landmarks = await createExpansion(request, 2, 'Landmarks')
    const rivers = await createExpansion(request, 2, 'Rivers')

    const section = await createSection(request, 2, { heading: 'Setup', expansionId: landmarks.id })
    expect(section.expansionId).toBe(landmarks.id)
    expect((await readGame(request, 2))?.sections).toEqual([section])

    for (const expansionId of [rivers.id, null]) {
      const response = await request.put(`/api/games/2/sections/${section.id}`, {
        data: { heading: 'Setup', text: '', expansionId },
      })
      expect(response.status()).toBe(200)
      expect(await response.json()).toMatchObject({ expansionId })
      expect((await readGame(request, 2))?.sections).toMatchObject([
        { expansionId },
      ])
    }
  })

  test('answers 404 for an unknown Expansion, or one of another Game', async ({ request }) => {
    const { id: otherGamesId } = await createExpansion(request, 1, 'Landmarks')
    const section = await createSection(request, 2, { heading: 'Setup' })

    for (const expansionId of [99, otherGamesId]) {
      const data = { heading: 'End', text: '', expansionId }
      const added = await request.post('/api/games/2/sections', { data })
      const changed = await request.put(`/api/games/2/sections/${section.id}`, { data })

      for (const response of [added, changed]) {
        expect(response.status()).toBe(404)
        expect(await response.json()).toEqual({ error: 'This Expansion does not exist' })
      }
    }
    expect((await readGame(request, 2))?.sections).toEqual([section])
  })

  test('takes the Section along when it is deleted, leaving the others', async ({ request }) => {
    const landmarks = await createExpansion(request, 2, 'Landmarks')
    const rivers = await createExpansion(request, 2, 'Rivers')
    const setup = await createSection(request, 2, { heading: 'Setup' })
    await createSection(request, 2, { heading: 'Landmark setup', expansionId: landmarks.id })
    const riverSetup = await createSection(request, 2, { heading: 'River setup', expansionId: rivers.id })

    const response = await request.delete(`/api/games/2/expansions/${landmarks.id}`)

    expect(response.status()).toBe(204)
    expect((await readGame(request, 2))?.sections).toEqual([setup, riverSetup])
  })
})

test.describe('PUT /api/games/:id/condensed-rules/order', () => {
  test('puts the Sections in the given order, with a new one at the end', async ({ request }) => {
    const [setup, turn, end] = await startCondensedRules(request, 2, ['Setup', 'A turn', 'End'])

    const response = await orderSections(request, 2, [end!.id, setup!.id, turn!.id])

    expect(response.status()).toBe(200)
    expect(await response.json()).toEqual([end, setup, turn])
    expect((await readGame(request, 2))?.sections).toEqual([end, setup, turn])

    const added = await createSection(request, 2, { heading: 'Scoring', text: '' })
    expect((await readGame(request, 2))?.sections).toEqual([end, setup, turn, added])
  })

  test('puts Sections it isn\'t given at the end, in the order they had', async ({ request }) => {
    const [setup, turn, end] = await startCondensedRules(request, 2, ['Setup', 'A turn', 'End'])
    await orderSections(request, 2, [end!.id, turn!.id, setup!.id])
    const added = await createSection(request, 2, { heading: 'Scoring', text: '' })

    const response = await orderSections(request, 2, [setup!.id, turn!.id])

    expect(await response.json()).toEqual([setup, turn, end, added])
  })

  test('ignores Sections that don\'t exist or belong to another Game', async ({ request }) => {
    const others = await startCondensedRules(request, 1, ['Income', 'Canals'])
    const [setup, end] = await startCondensedRules(request, 2, ['Setup', 'End'])

    const response = await orderSections(request, 2, [
      others[1]!.id,
      end!.id,
      999,
      others[0]!.id,
      setup!.id,
    ])

    expect(response.status()).toBe(200)
    expect(await response.json()).toEqual([end, setup])
    expect((await readGame(request, 1))?.sections).toEqual(others)
  })

  for (const data of [
    {},
    {
      sectionIds: ['1'],
    },
    {
      sectionIds: [1.5],
    },
  ]) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const response = await request.put('/api/games/2/condensed-rules/order', { data })

      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
    })
  }

  test('answers 404 for an unknown Game', async ({ request }) => {
    const response = await orderSections(request, 99, [1])

    expect(response.status()).toBe(404)
  })

  test('answers without Sections when they were all deleted', async ({ request }) => {
    const response = await orderSections(request, 2, [1])

    expect(response.status()).toBe(200)
    expect(await response.json()).toEqual([])
  })
})

import { createSection, INVALID_SECTIONS, sectionsOf, startCondensedRules } from './utils/condensed-rules'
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
      },
      {
        id: expect.any(Number),
        heading: 'A turn',
        text: '',
      },
      {
        id: expect.any(Number),
        heading: 'End',
        text: '',
      },
    ])
    expect(await sectionsOf(request, 2)).toEqual(sections)
    expect(await sectionsOf(request, 1)).toEqual([])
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
    expect(await sectionsOf(request, 2)).toEqual(sections)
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
      expect(await sectionsOf(request, 2)).toEqual([])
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
  expect(await sectionsOf(request, 2)).toEqual(sections)

  const deleted = await request.delete('/api/games/2')

  expect(deleted.status()).toBe(204)
  expect(await sectionsOf(request, 2)).toBeUndefined()
})

test.describe('POST /api/games/:id/sections', () => {
  test('adds a Section at the end', async ({ request }) => {
    const [setup] = await startCondensedRules(request, 2, ['Setup'])

    const response = await request.post('/api/games/2/sections', {
      data: {
        heading: ' Scoring ',
        text: 'Count **habitats**.',
      },
    })

    expect(response.status()).toBe(201)
    const added = await response.json()
    expect(added).toEqual({
      id: expect.any(Number),
      heading: 'Scoring',
      text: 'Count **habitats**.',
    })
    expect(await sectionsOf(request, 2)).toEqual([setup, added])
  })

  test('adds the first Section of a Game without Condensed rules', async ({ request }) => {
    const added = await createSection(request, 2, { heading: 'Setup', text: '' })

    expect(await sectionsOf(request, 2)).toEqual([added])
    expect(await sectionsOf(request, 1)).toEqual([])
  })

  for (const data of INVALID_SECTIONS) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const response = await request.post('/api/games/2/sections', { data })

      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
      expect(await sectionsOf(request, 2)).toEqual([])
    })
  }

  test('answers 404 for an unknown Game', async ({ request }) => {
    const response = await request.post('/api/games/99/sections', {
      data: { heading: 'Setup', text: '' },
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
      },
    })

    expect(response.status()).toBe(200)
    const updated = {
      id: setup!.id,
      heading: 'Getting ready',
      text: '- Deal tiles',
    }
    expect(await response.json()).toEqual(updated)
    expect(await sectionsOf(request, 2)).toEqual([updated, end])
  })

  for (const data of INVALID_SECTIONS) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const sections = await startCondensedRules(request, 2, ['Setup'])

      const response = await request.put(`/api/games/2/sections/${sections[0]!.id}`, { data })

      expect(response.status()).toBe(400)
      expect(await sectionsOf(request, 2)).toEqual(sections)
    })
  }

  test('answers 404 for an unknown Section, also when it\'s another Game\'s', async ({ request }) => {
    const sections = await startCondensedRules(request, 2, ['Setup'])

    for (const path of ['2/sections/999', `1/sections/${sections[0]!.id}`]) {
      const response = await request.put(`/api/games/${path}`, {
        data: { heading: 'End', text: '' },
      })
      expect(response.status()).toBe(404)
    }
    expect(await sectionsOf(request, 2)).toEqual(sections)
  })
})

import { sectionsOf, startCondensedRules } from './utils/condensed-rules'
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

import { createSection } from './utils/condensed-rules'
import { createExpansion } from './utils/expansions'
import { readGame } from './utils/games'
import { createHouseRule, INVALID_HOUSE_RULES, switchHouseRuleOff } from './utils/house-rules'
import { expect, test } from './utils/test'

test.use({
  library: ['Brass', 'Cascadia'],
})

test.describe('POST /api/games/:id/house-rules', () => {
  test('adds a House rule after the older ones, also without Condensed rules', async ({ request }) => {
    const first = await createHouseRule(request, 2, { text: 'Skip **flavour** text.' })
    const second = await createHouseRule(request, 2, { text: 'No snacks.' })

    expect(first).toEqual({
      id: expect.any(Number),
      text: 'Skip **flavour** text.',
      sectionId: null,
      expansionId: null,
      active: true,
    })
    expect((await readGame(request, 2))?.houseRules).toEqual([first, second])
    expect((await readGame(request, 1))?.houseRules).toEqual([])
  })

  for (const data of INVALID_HOUSE_RULES) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const response = await request.post('/api/games/2/house-rules', { data })

      expect(response.status()).toBe(400)
      expect(await response.json()).toEqual({
        error: expect.any(String),
      })
      expect((await readGame(request, 2))?.houseRules).toEqual([])
    })
  }

  for (const id of ['99', 'cascadia']) {
    test(`answers 404 for the unknown Game ${id}`, async ({ request }) => {
      const response = await request.post(`/api/games/${id}/house-rules`, {
        data: { text: 'No snacks.', sectionId: null, expansionId: null },
      })

      expect(response.status()).toBe(404)
    })
  }
})

test.describe('PUT /api/games/:gameId/house-rules/:id', () => {
  test('changes the text, keeping its place', async ({ request }) => {
    const first = await createHouseRule(request, 2, { text: 'Skip flavour text.' })
    const second = await createHouseRule(request, 2, { text: 'No snacks.' })

    const response = await request.put(`/api/games/2/house-rules/${first.id}`, {
      data: { text: '- Read it once', sectionId: null, expansionId: null },
    })

    expect(response.status()).toBe(200)
    const updated = { ...first, text: '- Read it once' }
    expect(await response.json()).toEqual(updated)
    expect((await readGame(request, 2))?.houseRules).toEqual([updated, second])
  })

  for (const data of INVALID_HOUSE_RULES) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const houseRule = await createHouseRule(request, 2, { text: 'No snacks.' })

      const response = await request.put(`/api/games/2/house-rules/${houseRule.id}`, { data })

      expect(response.status()).toBe(400)
      expect((await readGame(request, 2))?.houseRules).toEqual([houseRule])
    })
  }
})

test.describe('PATCH /api/games/:gameId/house-rules/:id', () => {
  test('switches a House rule off and on, keeping the rest and its place', async ({ request }) => {
    const setup = await createSection(request, 2, { heading: 'Setup' })
    const first = await createHouseRule(request, 2, { text: 'Skip flavour text.', sectionId: setup.id })
    const second = await createHouseRule(request, 2, { text: 'No snacks.' })

    for (const active of [false, true]) {
      const response = await request.patch(`/api/games/2/house-rules/${first.id}`, {
        data: { active },
      })

      expect(response.status()).toBe(200)
      expect(await response.json()).toEqual({ ...first, active })
      expect((await readGame(request, 2))?.houseRules).toEqual([
        { ...first, active },
        second,
      ])
    }
  })

  for (const data of [
    {},
    { active: 'false' },
  ]) {
    test(`answers 400 for the body ${JSON.stringify(data)}`, async ({ request }) => {
      const houseRule = await createHouseRule(request, 2, { text: 'No snacks.' })

      const response = await request.patch(`/api/games/2/house-rules/${houseRule.id}`, { data })

      expect(response.status()).toBe(400)
      expect((await readGame(request, 2))?.houseRules).toEqual([houseRule])
    })
  }
})

test('editing a House rule that\'s off keeps it off', async ({ request }) => {
  const houseRule = await createHouseRule(request, 2, { text: 'No snacks.' })
  await switchHouseRuleOff(request, 2, houseRule.id)

  const response = await request.put(`/api/games/2/house-rules/${houseRule.id}`, {
    data: { text: 'Snacks.', sectionId: null, expansionId: null },
  })

  expect(await response.json()).toMatchObject({ text: 'Snacks.', active: false })
  expect((await readGame(request, 2))?.houseRules).toMatchObject([
    { text: 'Snacks.', active: false },
  ])
})

test('deletes a House rule with 204, leaving the others', async ({ request }) => {
  const first = await createHouseRule(request, 2, { text: 'Skip flavour text.' })
  const second = await createHouseRule(request, 2, { text: 'No snacks.' })

  const response = await request.delete(`/api/games/2/house-rules/${first.id}`)

  expect(response.status()).toBe(204)
  expect((await readGame(request, 2))?.houseRules).toEqual([second])
})

test('answers 404 for changing, switching or deleting an unknown House rule, or one of another Game', async ({ request }) => {
  const houseRule = await createHouseRule(request, 2, { text: 'No snacks.' })

  for (const url of ['/api/games/2/house-rules/99', `/api/games/1/house-rules/${houseRule.id}`]) {
    const changed = await request.put(url, {
      data: { text: 'Snacks.', sectionId: null, expansionId: null },
    })
    const switched = await request.patch(url, {
      data: { active: false },
    })
    const deleted = await request.delete(url)

    for (const response of [changed, switched, deleted]) {
      expect(response.status()).toBe(404)
      expect(await response.json()).toEqual({ error: 'This House rule does not exist' })
    }
  }
  expect((await readGame(request, 2))?.houseRules).toEqual([houseRule])
})

test.describe('a House rule\'s Section', () => {
  test('is set when adding a House rule, and can be changed or removed', async ({ request }) => {
    const setup = await createSection(request, 2, { heading: 'Setup' })
    const end = await createSection(request, 2, { heading: 'End' })

    const houseRule = await createHouseRule(request, 2, { text: 'No snacks.', sectionId: setup.id })
    expect(houseRule.sectionId).toBe(setup.id)

    for (const sectionId of [end.id, null]) {
      const response = await request.put(`/api/games/2/house-rules/${houseRule.id}`, {
        data: { text: 'No snacks.', sectionId, expansionId: null },
      })
      expect(response.status()).toBe(200)
      expect((await readGame(request, 2))?.houseRules).toEqual([
        { ...houseRule, sectionId },
      ])
    }
  })

  test('answers 404 for an unknown Section, or one of another Game', async ({ request }) => {
    const { id: otherGamesId } = await createSection(request, 1, { heading: 'Setup' })
    const houseRule = await createHouseRule(request, 2, { text: 'No snacks.' })

    for (const sectionId of [99, otherGamesId]) {
      const data = { text: 'Snacks.', sectionId, expansionId: null }
      const added = await request.post('/api/games/2/house-rules', { data })
      const changed = await request.put(`/api/games/2/house-rules/${houseRule.id}`, { data })

      for (const response of [added, changed]) {
        expect(response.status()).toBe(404)
        expect(await response.json()).toEqual({ error: 'This Section does not exist' })
      }
    }
    expect((await readGame(request, 2))?.houseRules).toEqual([houseRule])
  })

  test('is taken off when the Section is deleted, keeping the House rule', async ({ request }) => {
    const setup = await createSection(request, 2, { heading: 'Setup' })
    const houseRule = await createHouseRule(request, 2, { text: 'No snacks.', sectionId: setup.id })

    await request.delete(`/api/games/2/sections/${setup.id}`)

    expect((await readGame(request, 2))?.houseRules).toEqual([
      { ...houseRule, sectionId: null },
    ])
  })

  test('is taken off when the Section goes along with its Expansion', async ({ request }) => {
    const { id: expansionId } = await createExpansion(request, 2, 'Landmarks')
    const setup = await createSection(request, 2, { heading: 'Landmark setup', expansionId })
    const houseRule = await createHouseRule(request, 2, { text: 'No snacks.', sectionId: setup.id })

    await request.delete(`/api/games/2/expansions/${expansionId}`)

    expect((await readGame(request, 2))?.houseRules).toEqual([
      { ...houseRule, sectionId: null },
    ])
  })
})

test.describe('a House rule\'s Expansion', () => {
  test('is set when adding a House rule, and can be changed or removed', async ({ request }) => {
    const landmarks = await createExpansion(request, 2, 'Landmarks')
    const rivers = await createExpansion(request, 2, 'Rivers')

    const houseRule = await createHouseRule(request, 2, { text: 'No snacks.', expansionId: landmarks.id })
    expect(houseRule.expansionId).toBe(landmarks.id)

    for (const expansionId of [rivers.id, null]) {
      const response = await request.put(`/api/games/2/house-rules/${houseRule.id}`, {
        data: { text: 'No snacks.', sectionId: null, expansionId },
      })
      expect(response.status()).toBe(200)
      expect((await readGame(request, 2))?.houseRules).toEqual([
        { ...houseRule, expansionId },
      ])
    }
  })

  test('answers 404 for an unknown Expansion, or one of another Game', async ({ request }) => {
    const { id: otherGamesId } = await createExpansion(request, 1, 'Landmarks')
    const houseRule = await createHouseRule(request, 2, { text: 'No snacks.' })

    for (const expansionId of [99, otherGamesId]) {
      const data = { text: 'Snacks.', sectionId: null, expansionId }
      const added = await request.post('/api/games/2/house-rules', { data })
      const changed = await request.put(`/api/games/2/house-rules/${houseRule.id}`, { data })

      for (const response of [added, changed]) {
        expect(response.status()).toBe(404)
        expect(await response.json()).toEqual({ error: 'This Expansion does not exist' })
      }
    }
    expect((await readGame(request, 2))?.houseRules).toEqual([houseRule])
  })

  test('stays the same when its Section gets another one', async ({ request }) => {
    const landmarks = await createExpansion(request, 2, 'Landmarks')
    const setup = await createSection(request, 2, { heading: 'Setup', expansionId: landmarks.id })
    const houseRule = await createHouseRule(request, 2, { text: 'No snacks.', sectionId: setup.id, expansionId: landmarks.id })

    await request.put(`/api/games/2/sections/${setup.id}`, {
      data: { heading: 'Setup', text: '', expansionId: null },
    })

    expect((await readGame(request, 2))?.houseRules).toEqual([houseRule])
  })

  test('takes its House rules along when it is deleted, leaving the others', async ({ request }) => {
    const landmarks = await createExpansion(request, 2, 'Landmarks')
    const rivers = await createExpansion(request, 2, 'Rivers')
    const setup = await createSection(request, 2, { heading: 'Landmark setup', expansionId: landmarks.id })
    await createHouseRule(request, 2, { text: 'No snacks.', expansionId: landmarks.id })
    await createHouseRule(request, 2, { text: 'Deal two.', sectionId: setup.id, expansionId: landmarks.id })
    const ofRivers = await createHouseRule(request, 2, { text: 'Fish first.', sectionId: setup.id, expansionId: rivers.id })

    await request.delete(`/api/games/2/expansions/${landmarks.id}`)

    expect((await readGame(request, 2))?.houseRules).toEqual([
      { ...ofRivers, sectionId: null },
    ])
  })
})

test('keeps a Game\'s House rules when it is edited, and deletes them along with it', async ({ request }) => {
  const houseRule = await createHouseRule(request, 2, { text: 'No snacks.' })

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
    houseRules: [houseRule],
  })

  await request.delete('/api/games/2')

  const changed = await request.put(`/api/games/2/house-rules/${houseRule.id}`, {
    data: { text: 'Snacks.', sectionId: null, expansionId: null },
  })
  expect(changed.status()).toBe(404)
})

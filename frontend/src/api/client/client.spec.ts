import type { ListGamesResponse } from 'contracts'
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { jsonResponse, requestedUrl } from '@/lib/test-utils/fetch'
import { ApiError } from './api-error'
import { del, get, post, put } from './client'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('api client', () => {
  it('turns a failed response into an ApiError with the API\'s message and status', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: 'Not found' }, 404))

    const error = await get('/api/games').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, message: 'Not found' })
  })

  it('sends the body to the route with the right method', async () => {
    const game = {
      id: 1,
      name: 'Harmonies',
      minPlayers: null,
      maxPlayers: null,
      difficulty: null,
      tags: [],
      expansions: [],
      sections: [],
      houseRules: [],
    }
    const fields = {
      name: 'Harmonies',
      minPlayers: null,
      maxPlayers: null,
      difficulty: null,
      tags: [],
    }
    fetchMock.mockResolvedValueOnce(jsonResponse(game))

    const updated = await put('/api/games/1', fields)

    expect(updated).toEqual(game)
    expect(requestedUrl(fetchMock)).toMatch(/\/api\/games\/1$/)
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: 'PUT',
      body: JSON.stringify(fields),
    })
  })

  it('only accepts the routes of each method, with their body', () => {
    expectTypeOf(get<'/api/games'>).returns.resolves.toEqualTypeOf<ListGamesResponse>()

    // @ts-expect-error unknown route
    expectTypeOf(get<'/api/nope'>)
    // @ts-expect-error a single Game can't be fetched
    expectTypeOf(get<'/api/games/1'>)
    // @ts-expect-error the Library can't be deleted
    expectTypeOf(del<'/api/games'>)
    // @ts-expect-error not the route of a Game itself
    expectTypeOf(put<'/api/games/1/rulebooks'>)
    // @ts-expect-error a Game needs a name
    expectTypeOf(post<'/api/games'>).toBeCallableWith('/api/games', {})
  })
})

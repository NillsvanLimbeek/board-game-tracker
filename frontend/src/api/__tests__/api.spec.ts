import type { ListGamesResponse } from 'shared'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, requestedUrl } from '../../__tests__/utils/fetch'
import { api, ApiError } from '../client'
import { gamesQuery } from '../games'
import { createQueryClient } from '../query-client'
import { mountGamesQuery } from './utils/mount-games-query'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('games query', () => {
  it('returns the Games from GET /api/games', async () => {
    const games: ListGamesResponse = [
      { id: 1, name: 'Too Many Bones', difficulty: 3.6 },
      { id: 2, name: 'Sprawlopolis', difficulty: null },
    ]
    fetchMock.mockResolvedValueOnce(jsonResponse(games))

    const result = await createQueryClient().fetchQuery(gamesQuery())

    expect(result).toEqual(games)
    expect(requestedUrl(fetchMock)).toMatch(/\/api\/games$/)
  })

  it('fails with the ApiError without retrying a 4xx response', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'Unauthorized' }, 401))

    const query = mountGamesQuery()

    await vi.waitFor(() => expect(query.isError.value).toBe(true))
    expect(query.error.value).toMatchObject({ status: 401, message: 'Unauthorized' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('api client', () => {
  it('turns a failed response into an ApiError with the API\'s message and status', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: 'Not found' }, 404))

    const error = await api('/nope').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, message: 'Not found' })
  })
})

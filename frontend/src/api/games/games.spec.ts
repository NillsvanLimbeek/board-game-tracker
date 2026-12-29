import type { ListGamesResponse } from 'contracts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/api/query-client'
import { jsonResponse, requestedUrl } from '@/lib/test-utils/fetch'
import { mountGamesQuery } from '@/lib/test-utils/mount-games-query'
import { gamesQuery } from './games'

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
      {
        id: 1,
        name: 'Too Many Bones',
        minPlayers: 1,
        maxPlayers: 4,
        difficulty: 3.6,
        tags: [
          { id: 1, name: 'Co-op' },
        ],
        expansions: [],
        sections: [],
        houseRules: [],
      },
      {
        id: 2,
        name: 'Sprawlopolis',
        minPlayers: null,
        maxPlayers: null,
        difficulty: null,
        tags: [],
        expansions: [],
        sections: [],
        houseRules: [],
      },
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

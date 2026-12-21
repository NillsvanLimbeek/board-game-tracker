import type { ListGamesResponse } from 'shared'
import { queryOptions, useQuery } from '@tanstack/vue-query'
import { api } from '@/api/client'
import { GAMES_QUERY_KEY } from '@/lib/constants/query'

export function gamesQuery() {
  return queryOptions({
    queryKey: GAMES_QUERY_KEY,
    queryFn: () => api<ListGamesResponse>('/games'),
  })
}

export function useGamesQuery() {
  return useQuery(gamesQuery())
}

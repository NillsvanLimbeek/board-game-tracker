import type { ListGamesResponse } from 'shared'
import { queryOptions, useQuery } from '@tanstack/vue-query'
import { api } from './client'

export const gameKeys = {
  all: ['games'] as const,
}

export function gamesQuery() {
  return queryOptions({
    queryKey: gameKeys.all,
    queryFn: () => api<ListGamesResponse>('/games'),
  })
}

export function useGamesQuery() {
  return useQuery(gamesQuery())
}

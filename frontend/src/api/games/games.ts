import type { UndefinedInitialQueryOptionsWithDataTag, UseMutationReturnType, UseQueryReturnType } from '@tanstack/vue-query'
import type { CreateGameRequest, CreateGameResponse, ListGamesResponse } from 'shared'
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { api } from '@/api/client'
import { GAMES_QUERY_KEY } from '@/lib/constants/query'

export function gamesQuery(): UndefinedInitialQueryOptionsWithDataTag<ListGamesResponse, Error, ListGamesResponse, typeof GAMES_QUERY_KEY> {
  return queryOptions({
    queryKey: GAMES_QUERY_KEY,
    queryFn: () => api<ListGamesResponse>('/games'),
  })
}

export function useGamesQuery(): UseQueryReturnType<ListGamesResponse, Error> {
  return useQuery(gamesQuery())
}

/** Adds a Game with `POST /api/games`. */
export function useCreateGameMutation(): UseMutationReturnType<CreateGameResponse, Error, CreateGameRequest, unknown> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateGameRequest) =>
      api<CreateGameResponse>('/games', { method: 'POST', body }),
    // Refetch whether it worked or not: a 409 means the Library changed elsewhere.
    // Returning the promise makes the mutation settle only once the list is fresh.
    onSettled: () => queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY }),
  })
}

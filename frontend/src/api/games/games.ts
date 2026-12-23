import type { UndefinedInitialQueryOptionsWithDataTag, UseMutationReturnType, UseQueryReturnType } from '@tanstack/vue-query'
import type { CreateGameRequest, CreateGameResponse, ListGamesResponse, UpdateGameRequest, UpdateGameResponse } from 'contracts'
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { api, ApiError } from '@/api/client'
import { GAMES_QUERY_KEY } from '@/lib/constants/query'

export function gamesQuery(): UndefinedInitialQueryOptionsWithDataTag<ListGamesResponse, Error, ListGamesResponse, typeof GAMES_QUERY_KEY> {
  return queryOptions({
    queryKey: GAMES_QUERY_KEY,
    queryFn: () => api<ListGamesResponse>('/games'),
    // Fail without a connection, instead of showing the Library as loading until there is one.
    networkMode: 'always',
    // 'always' turns this off by default.
    refetchOnReconnect: true,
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

/** Replaces the fields of the Game with this id with `PUT /api/games/:id`. */
export function useUpdateGameMutation(): UseMutationReturnType<UpdateGameResponse, Error, { id: number, fields: UpdateGameRequest }, unknown> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, fields }: { id: number, fields: UpdateGameRequest }) =>
      api<UpdateGameResponse>(`/games/${id}`, { method: 'PUT', body: fields }),
    // Fail without a connection, instead of waiting for one and saving later.
    networkMode: 'always',
    // Show the change right away, so a failing refetch can't hide it.
    onSuccess: (updated) => {
      queryClient.setQueryData(gamesQuery().queryKey, games => games?.map(game => game.id === updated.id
        ? updated
        : game))
    },
    // Refetch whether it worked or not: a 404 or 409 means the Library changed elsewhere.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY })
    },
  })
}

/**
 * Deletes a Game by id with `DELETE /api/games/:id`. A 404 means it was already deleted
 * elsewhere, which counts as success.
 */
export function useDeleteGameMutation(): UseMutationReturnType<void, Error, number, unknown> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      try {
        await api(`/games/${id}`, { method: 'DELETE' })
      }
      catch (error) {
        if (!(error instanceof ApiError && error.status === 404))
          throw error
      }
    },
    // Fail without a connection, instead of waiting for one and deleting later.
    networkMode: 'always',
    // Take the Game off the list right away, so a failing refetch can't leave it there.
    onSuccess: (_data, id) => {
      queryClient.setQueryData(gamesQuery().queryKey, games => games?.filter(game => game.id !== id))
      void queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY })
    },
  })
}

import type { QueryClient, UseMutationReturnType } from '@tanstack/vue-query'
import type { CreateExpansionResponse, Expansion, UpdateExpansionRequest, UpdateExpansionResponse } from 'contracts'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { ApiError, del, patch, post } from '@/api/client'
import { gamesQuery } from '@/api/games'
import { GAMES_QUERY_KEY } from '@/lib/constants/query'

/** Shows a saved change right away, so a failing refetch can't hide it. */
function changeCachedExpansions(queryClient: QueryClient, gameId: number, change: (expansions: Expansion[]) => Expansion[]): void {
  queryClient.setQueryData(gamesQuery().queryKey, games => games?.map(game => game.id === gameId
    ? {
        ...game,
        expansions: change(game.expansions),
      }
    : game))
}

/** Adds an Expansion to a Game with `POST /api/games/:id/expansions`. */
export function useCreateExpansionMutation(): UseMutationReturnType<CreateExpansionResponse, Error, { gameId: number, name: string }, unknown> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ gameId, name }: { gameId: number, name: string }) =>
      post(`/api/games/${gameId}/expansions`, { name }),
    // Fail without a connection, instead of waiting for one and adding later.
    networkMode: 'always',
    onSuccess: (created, { gameId }) => {
      changeCachedExpansions(queryClient, gameId, expansions => [
        ...expansions.filter(({ id }) => id !== created.id),
        created,
      ])
    },
    // Refetch whether it worked or not: a 404 or 409 means the Game changed elsewhere.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY })
    },
  })
}

/** Changes the given fields of an Expansion with `PATCH /api/games/:gameId/expansions/:id`. */
export function useUpdateExpansionMutation(): UseMutationReturnType<UpdateExpansionResponse, Error, { gameId: number, id: number, changes: UpdateExpansionRequest }, unknown> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ gameId, id, changes }: { gameId: number, id: number, changes: UpdateExpansionRequest }) =>
      patch(`/api/games/${gameId}/expansions/${id}`, changes),
    // One at a time, so quick taps on a switch reach the server in the order they were made.
    scope: { id: 'update-expansion' },
    // Fail without a connection, instead of waiting for one and saving later.
    networkMode: 'always',
    onSuccess: (updated, { gameId }) => {
      changeCachedExpansions(queryClient, gameId, expansions => expansions.map(expansion => expansion.id === updated.id
        ? updated
        : expansion))
    },
    // Refetch whether it worked or not: a 404 or 409 means the Game changed elsewhere.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY })
    },
  })
}

/**
 * Deletes an Expansion with `DELETE /api/games/:gameId/expansions/:id`. A 404 means it was
 * already deleted elsewhere, which counts as success.
 */
export function useDeleteExpansionMutation(): UseMutationReturnType<void, Error, { gameId: number, id: number }, unknown> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ gameId, id }: { gameId: number, id: number }) => {
      try {
        await del(`/api/games/${gameId}/expansions/${id}`)
      }
      catch (error) {
        if (!(error instanceof ApiError && error.status === 404))
          throw error
      }
    },
    // Fail without a connection, instead of waiting for one and deleting later.
    networkMode: 'always',
    onSuccess: (_data, { gameId, id }) => {
      changeCachedExpansions(queryClient, gameId, expansions => expansions.filter(expansion => expansion.id !== id))
      void queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY })
    },
  })
}

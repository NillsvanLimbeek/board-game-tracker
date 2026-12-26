import type { CreateExpansionResponse, Expansion, Game, UpdateExpansionRequest, UpdateExpansionResponse } from 'contracts'
import type { LibraryMutation } from '@/lib/types/library-mutation'
import { del, patch, post } from '@/api/client'
import { useLibraryMutation } from '@/api/use-library-mutation'
import { changeGame } from '@/lib/utils/games'
import { ignoreNotFound } from '@/lib/utils/ignore-not-found'

function changeExpansions(games: Game[], gameId: number, change: (expansions: Expansion[]) => Expansion[]): Game[] {
  return changeGame(games, gameId, game => ({
    ...game,
    expansions: change(game.expansions),
  }))
}

/** Adds an Expansion to a Game with `POST /api/games/:id/expansions`. */
export function useCreateExpansionMutation(): LibraryMutation<CreateExpansionResponse, { gameId: number, name: string }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, name }) => post(`/api/games/${gameId}/expansions`, { name }),
    updateGames: (games, created, { gameId }) => changeExpansions(games, gameId, expansions => [
      ...expansions.filter(({ id }) => id !== created.id),
      created,
    ]),
  })
}

/** Changes the given fields of an Expansion with `PATCH /api/games/:gameId/expansions/:id`. */
export function useUpdateExpansionMutation(): LibraryMutation<UpdateExpansionResponse, { gameId: number, id: number, changes: UpdateExpansionRequest }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, id, changes }) => patch(`/api/games/${gameId}/expansions/${id}`, changes),
    // One at a time, so quick taps on a switch reach the server in the order they were made.
    scope: { id: 'update-expansion' },
    updateGames: (games, updated, { gameId }) => changeExpansions(games, gameId, expansions => expansions.map((expansion) => {
      if (expansion.id === updated.id)
        return updated

      return expansion
    })),
  })
}

/** Deletes an Expansion with `DELETE /api/games/:gameId/expansions/:id`. */
export function useDeleteExpansionMutation(): LibraryMutation<void, { gameId: number, id: number }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, id }) => ignoreNotFound(del(`/api/games/${gameId}/expansions/${id}`)),
    updateGames: (games, _data, { gameId, id }) => changeExpansions(games, gameId, expansions => expansions.filter(expansion => expansion.id !== id)),
  })
}

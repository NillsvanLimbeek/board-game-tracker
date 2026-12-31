import type { CreateExpansionResponse, Expansion, Game, UpdateExpansionResponse } from 'contracts'
import type { LibraryMutation } from '@/lib/types/library-mutation'
import { del, patch, post } from '@/api/client'
import { useLibraryMutation } from '@/api/use-library-mutation'
import { useSwitchErrorToast } from '@/composables/use-switch-error-toast'
import { UPDATE_EXPANSION_SCOPE } from '@/lib/constants/expansions'
import { changeGame } from '@/lib/utils/games'
import { ignoreNotFound } from '@/lib/utils/ignore-not-found'
import { replaceById, upsertById } from '@/lib/utils/lists'
import { withoutExpansion } from '@/lib/utils/sections'

function changeExpansions(games: Game[], gameId: number, change: (expansions: Expansion[]) => Expansion[]): Game[] {
  return changeGame(games, gameId, game => ({
    ...game,
    expansions: change(game.expansions),
  }))
}

function replaceExpansion(games: Game[], gameId: number, changed: Expansion): Game[] {
  return changeExpansions(games, gameId, expansions => replaceById(expansions, changed))
}

export function useCreateExpansionMutation(): LibraryMutation<CreateExpansionResponse, { gameId: number, name: string }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, name }) => post(`/api/games/${gameId}/expansions`, { name }),
    updateGames: (games, created, { gameId }) => changeExpansions(games, gameId, expansions => upsertById(expansions, created)),
  })
}

export function useRenameExpansionMutation(): LibraryMutation<UpdateExpansionResponse, { gameId: number, id: number, name: string }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, id, name }) => patch(`/api/games/${gameId}/expansions/${id}`, { name }),
    scope: UPDATE_EXPANSION_SCOPE,
    updateGames: (games, renamed, { gameId }) => replaceExpansion(games, gameId, renamed),
  })
}

export function useSwitchExpansionMutation(): LibraryMutation<UpdateExpansionResponse, { gameId: number, id: number, name: string, active: boolean }> {
  return useLibraryMutation({
    ...useSwitchErrorToast('switch-expansion', ({ name }) => name),
    mutationFn: ({ gameId, id, active }) => patch(`/api/games/${gameId}/expansions/${id}`, { active }),
    scope: UPDATE_EXPANSION_SCOPE,
    updateGames: (games, switched, { gameId }) => replaceExpansion(games, gameId, switched),
  })
}

export function useDeleteExpansionMutation(): LibraryMutation<void, { gameId: number, id: number }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, id }) => ignoreNotFound(del(`/api/games/${gameId}/expansions/${id}`)),
    updateGames: (games, _data, { gameId, id }) => changeGame(games, gameId, game => withoutExpansion(game, id)),
  })
}

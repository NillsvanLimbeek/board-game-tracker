import type { CreateHouseRuleRequest, CreateHouseRuleResponse, Game, HouseRule, SwitchHouseRuleResponse, UpdateHouseRuleRequest, UpdateHouseRuleResponse } from 'contracts'
import type { LibraryMutation } from '@/lib/types/library-mutation'
import { del, patch, post, put } from '@/api/client'
import { useLibraryMutation } from '@/api/use-library-mutation'
import { useSwitchErrorToast } from '@/composables/use-switch-error-toast'
import { changeGame } from '@/lib/utils/games'
import { ignoreNotFound } from '@/lib/utils/ignore-not-found'
import { replaceById, upsertById } from '@/lib/utils/lists'

function changeHouseRules(games: Game[], gameId: number, change: (houseRules: HouseRule[]) => HouseRule[]): Game[] {
  return changeGame(games, gameId, game => ({
    ...game,
    houseRules: change(game.houseRules),
  }))
}

function replaceHouseRule(games: Game[], gameId: number, changed: HouseRule): Game[] {
  return changeHouseRules(games, gameId, houseRules => replaceById(houseRules, changed))
}

export function useCreateHouseRuleMutation(): LibraryMutation<CreateHouseRuleResponse, { gameId: number, fields: CreateHouseRuleRequest }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, fields }) => post(`/api/games/${gameId}/house-rules`, fields),
    updateGames: (games, created, { gameId }) => changeHouseRules(games, gameId, houseRules => upsertById(houseRules, created)),
  })
}

export function useUpdateHouseRuleMutation(): LibraryMutation<UpdateHouseRuleResponse, { gameId: number, id: number, fields: UpdateHouseRuleRequest }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, id, fields }) => put(`/api/games/${gameId}/house-rules/${id}`, fields),
    updateGames: (games, updated, { gameId }) => replaceHouseRule(games, gameId, updated),
  })
}

export function useSwitchHouseRuleMutation(): LibraryMutation<SwitchHouseRuleResponse, { gameId: number, id: number, active: boolean }> {
  return useLibraryMutation({
    ...useSwitchErrorToast('switch-house-rule', () => 'a house rule'),
    mutationFn: ({ gameId, id, active }) => patch(`/api/games/${gameId}/house-rules/${id}`, { active }),
    // One at a time, so quick taps on a switch reach the server in the order they were made.
    scope: { id: 'switch-house-rule' },
    updateGames: (games, switched, { gameId }) => replaceHouseRule(games, gameId, switched),
  })
}

export function useDeleteHouseRuleMutation(): LibraryMutation<void, { gameId: number, id: number }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, id }) => ignoreNotFound(del(`/api/games/${gameId}/house-rules/${id}`)),
    updateGames: (games, _data, { gameId, id }) => changeHouseRules(games, gameId, houseRules =>
      houseRules.filter(houseRule => houseRule.id !== id)),
  })
}

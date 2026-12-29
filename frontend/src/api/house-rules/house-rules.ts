import type { CreateHouseRuleRequest, CreateHouseRuleResponse, Game, HouseRule, UpdateHouseRuleRequest, UpdateHouseRuleResponse } from 'contracts'
import type { LibraryMutation } from '@/lib/types/library-mutation'
import { del, post, put } from '@/api/client'
import { useLibraryMutation } from '@/api/use-library-mutation'
import { changeGame } from '@/lib/utils/games'
import { ignoreNotFound } from '@/lib/utils/ignore-not-found'

function changeHouseRules(games: Game[], gameId: number, change: (houseRules: HouseRule[]) => HouseRule[]): Game[] {
  return changeGame(games, gameId, game => ({
    ...game,
    houseRules: change(game.houseRules),
  }))
}

export function useCreateHouseRuleMutation(): LibraryMutation<CreateHouseRuleResponse, { gameId: number, fields: CreateHouseRuleRequest }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, fields }) => post(`/api/games/${gameId}/house-rules`, fields),
    updateGames: (games, created, { gameId }) => changeHouseRules(games, gameId, houseRules => [
      ...houseRules.filter(({ id }) => id !== created.id),
      created,
    ]),
  })
}

export function useUpdateHouseRuleMutation(): LibraryMutation<UpdateHouseRuleResponse, { gameId: number, id: number, fields: UpdateHouseRuleRequest }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, id, fields }) => put(`/api/games/${gameId}/house-rules/${id}`, fields),
    updateGames: (games, updated, { gameId }) => changeHouseRules(games, gameId, houseRules => houseRules.map((houseRule) => {
      if (houseRule.id === updated.id)
        return updated

      return houseRule
    })),
  })
}

export function useDeleteHouseRuleMutation(): LibraryMutation<void, { gameId: number, id: number }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, id }) => ignoreNotFound(del(`/api/games/${gameId}/house-rules/${id}`)),
    updateGames: (games, _data, { gameId, id }) => changeHouseRules(games, gameId, houseRules =>
      houseRules.filter(houseRule => houseRule.id !== id)),
  })
}

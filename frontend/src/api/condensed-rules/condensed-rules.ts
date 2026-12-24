import type { UseMutationReturnType } from '@tanstack/vue-query'
import type { StartCondensedRulesResponse } from 'contracts'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { post } from '@/api/client'
import { gamesQuery } from '@/api/games'
import { GAMES_QUERY_KEY } from '@/lib/constants/query'

/** Adds a Game's first Sections, without text, with `POST /api/games/:id/condensed-rules`. */
export function useStartCondensedRulesMutation(): UseMutationReturnType<StartCondensedRulesResponse, Error, { gameId: number, headings: string[] }, unknown> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ gameId, headings }: { gameId: number, headings: string[] }) =>
      post(`/api/games/${gameId}/condensed-rules`, { headings }),
    // Fail without a connection, instead of waiting for one and adding later.
    networkMode: 'always',
    // Show the Sections right away, so a failing refetch can't hide them.
    onSuccess: (sections, { gameId }) => {
      queryClient.setQueryData(gamesQuery().queryKey, games => games?.map(game => game.id === gameId
        ? { ...game, sections }
        : game))
    },
    // Refetch whether it worked or not: a 404 or 409 means the Game changed elsewhere.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY })
    },
  })
}

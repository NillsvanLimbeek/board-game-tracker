import type { StartCondensedRulesResponse } from 'contracts'
import type { LibraryMutation } from '@/lib/types/library-mutation'
import { post } from '@/api/client'
import { useLibraryMutation } from '@/api/use-library-mutation'
import { changeGame } from '@/lib/utils/games'

/** Adds a Game's first Sections, without text, with `POST /api/games/:id/condensed-rules`. */
export function useStartCondensedRulesMutation(): LibraryMutation<StartCondensedRulesResponse, { gameId: number, headings: string[] }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, headings }) => post(`/api/games/${gameId}/condensed-rules`, { headings }),
    updateGames: (games, sections, { gameId }) => changeGame(games, gameId, game => ({ ...game, sections })),
  })
}

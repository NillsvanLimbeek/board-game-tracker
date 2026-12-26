import type { CreateSectionRequest, CreateSectionResponse, StartCondensedRulesResponse, UpdateSectionRequest, UpdateSectionResponse } from 'contracts'
import type { LibraryMutation } from '@/lib/types/library-mutation'
import { post, put } from '@/api/client'
import { useLibraryMutation } from '@/api/use-library-mutation'
import { changeGame } from '@/lib/utils/games'

/** Adds a Game's first Sections, without text, with `POST /api/games/:id/condensed-rules`. */
export function useStartCondensedRulesMutation(): LibraryMutation<StartCondensedRulesResponse, { gameId: number, headings: string[] }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, headings }) => post(`/api/games/${gameId}/condensed-rules`, { headings }),
    updateGames: (games, sections, { gameId }) => changeGame(games, gameId, game => ({ ...game, sections })),
  })
}

/** Adds a Section at the end of a Game's Condensed rules with `POST /api/games/:id/sections`. */
export function useCreateSectionMutation(): LibraryMutation<CreateSectionResponse, { gameId: number, fields: CreateSectionRequest }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, fields }) => post(`/api/games/${gameId}/sections`, fields),
    updateGames: (games, created, { gameId }) => changeGame(games, gameId, game => ({
      ...game,
      sections: [
        ...game.sections.filter(({ id }) => id !== created.id),
        created,
      ],
    })),
  })
}

/** Changes a Section's heading and text with `PUT /api/games/:gameId/sections/:id`. */
export function useUpdateSectionMutation(): LibraryMutation<UpdateSectionResponse, { gameId: number, id: number, fields: UpdateSectionRequest }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, id, fields }) => put(`/api/games/${gameId}/sections/${id}`, fields),
    updateGames: (games, updated, { gameId }) => changeGame(games, gameId, game => ({
      ...game,
      sections: game.sections.map((section) => {
        if (section.id === updated.id)
          return updated

        return section
      }),
    })),
  })
}

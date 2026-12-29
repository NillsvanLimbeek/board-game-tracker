import type { CreateSectionRequest, CreateSectionResponse, OrderSectionsRequest, OrderSectionsResponse, StartCondensedRulesResponse, UpdateSectionRequest, UpdateSectionResponse } from 'contracts'
import type { LibraryMutation } from '@/lib/types/library-mutation'
import { del, post, put } from '@/api/client'
import { useLibraryMutation } from '@/api/use-library-mutation'
import { changeGame } from '@/lib/utils/games'
import { ignoreNotFound } from '@/lib/utils/ignore-not-found'
import { withoutSections } from '@/lib/utils/sections'

export function useStartCondensedRulesMutation(): LibraryMutation<StartCondensedRulesResponse, { gameId: number, headings: string[] }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, headings }) => post(`/api/games/${gameId}/condensed-rules`, { headings }),
    updateGames: (games, sections, { gameId }) => changeGame(games, gameId, game => ({ ...game, sections })),
  })
}

export function useOrderSectionsMutation(): LibraryMutation<OrderSectionsResponse, OrderSectionsRequest & { gameId: number }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, sectionIds }) => put(`/api/games/${gameId}/condensed-rules/order`, { sectionIds }),
    updateGames: (games, sections, { gameId }) => changeGame(games, gameId, game => ({ ...game, sections })),
  })
}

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

export function useDeleteSectionMutation(): LibraryMutation<void, { gameId: number, id: number }> {
  return useLibraryMutation({
    mutationFn: ({ gameId, id }) => ignoreNotFound(del(`/api/games/${gameId}/sections/${id}`)),
    updateGames: (games, _data, { gameId, id }) => changeGame(games, gameId, game => withoutSections(game, section => section.id === id)),
  })
}

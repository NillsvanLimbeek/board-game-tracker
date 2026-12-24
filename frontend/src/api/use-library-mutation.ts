import type { Game } from 'contracts'
import type { LibraryMutation, LibraryMutationOptions } from '@/lib/types/library-mutation'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { GAMES_QUERY_KEY } from '@/lib/constants/query'

/** A mutation that changes something in the Library; `updateGames` applies it to the cached Games. */
export function useLibraryMutation<Data, Variables>({ updateGames, ...options }: LibraryMutationOptions<Data, Variables>): LibraryMutation<Data, Variables> {
  const queryClient = useQueryClient()
  return useMutation<Data, Error, Variables>({
    ...options,
    // Show the change right away, so a failing refetch can't hide it.
    onSuccess: (data, variables) => {
      queryClient.setQueryData<Game[]>(GAMES_QUERY_KEY, games => games && updateGames(games, data, variables))
    },
    // Refetch whether it worked or not: a 404 or 409 means the Library changed elsewhere.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY })
    },
  })
}

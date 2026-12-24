import type { MutationOptions, UseMutationReturnType } from '@tanstack/vue-query'
import type { Game } from 'contracts'

export type LibraryMutation<Data, Variables> = UseMutationReturnType<Data, Error, Variables, unknown>

export interface LibraryMutationOptions<Data, Variables>
  extends Omit<MutationOptions<Data, Error, Variables>, 'onSuccess' | 'onSettled'> {
  updateGames: (games: Game[], data: Data, variables: Variables) => Game[]
}

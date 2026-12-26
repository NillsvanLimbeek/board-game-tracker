import type { Game } from 'contracts'
import type { ComputedRef, MaybeRefOrGetter } from 'vue'
import { computed, toValue } from 'vue'
import { useGamesQuery } from '@/api/games'

export function useGame(id: MaybeRefOrGetter<string>): {
  game: ComputedRef<Game | undefined>
  games: ComputedRef<Game[] | undefined>
  mayStillLoad: ComputedRef<boolean>
  loadFailed: ComputedRef<boolean>
  retry: () => void
} {
  const { data, isPending, isFetching, isError, refetch } = useGamesQuery()

  return {
    game: computed(() => data.value?.find(game => String(game.id) === toValue(id))),
    games: computed(() => data.value),
    // A cached Library may miss a Game added on another device, until it's refetched.
    mayStillLoad: computed(() => isPending.value || isFetching.value),
    loadFailed: computed(() => isError.value),
    retry: () => void refetch(),
  }
}

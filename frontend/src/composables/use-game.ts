import type { MaybeRefOrGetter } from 'vue'
import type { GameQuery } from '@/lib/types/game-query'
import { computed, toValue } from 'vue'
import { useGamesQuery } from '@/api/games'

export function useGame(id: MaybeRefOrGetter<string>): GameQuery {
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

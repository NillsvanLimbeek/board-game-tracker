import type { Game } from 'contracts'
import type { ComputedRef, MaybeRefOrGetter } from 'vue'
import { computed, toValue } from 'vue'
import { useGamesQuery } from '@/api/games'

/** Finds the Game with the `id` from a page's URL in the Library. */
export function useGame(id: MaybeRefOrGetter<string>): {
  /** The Game; undefined while it loads, or when no Game has the id. */
  game: ComputedRef<Game | undefined>
  /** The whole Library; undefined until it has loaded. */
  games: ComputedRef<Game[] | undefined>
  /** Whether a missing Game may still turn up. */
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

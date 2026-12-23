import type { Game } from 'contracts'
import type { ComputedRef, Ref } from 'vue'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { QUICK_ACTIONS_QUERY_PARAM } from '@/lib/constants/quick-actions'

/**
 * Which Game's quick actions are open, kept in the URL (`?actions=<id>`) so the back button closes them.
 * A reload doesn't bring them back: UDrawer reports itself closed when it mounts, clearing the parameter.
 */
export function useQuickActions(games: Readonly<Ref<Game[] | undefined>>): {
  /** The Game whose quick actions are open; undefined while closed or when it isn't in the Library. */
  game: ComputedRef<Game | undefined>
  open: (game: Game) => void
  close: () => void
} {
  const route = useRoute()
  const router = useRouter()

  const openId = computed(() => route.query[QUICK_ACTIONS_QUERY_PARAM])
  // Going back takes a moment, and one swipe or tap can ask to close more than once:
  // only the first may go back, or the next would leave the page.
  const isClosing = ref(false)
  watch(openId, () => {
    isClosing.value = false
  }, { flush: 'sync' })

  const game = computed(() => isClosing.value
    ? undefined
    : games.value?.find(({ id }) => String(id) === openId.value))

  function open({ id }: Game): void {
    router.push({
      query: { ...route.query, [QUICK_ACTIONS_QUERY_PARAM]: id },
    })
  }

  function close(): void {
    if (openId.value === undefined || isClosing.value)
      return
    isClosing.value = true
    // Nothing to go back to when this URL was opened directly.
    if (router.options.history.state.back) {
      router.back()
    }
    else {
      router.replace({
        query: { ...route.query, [QUICK_ACTIONS_QUERY_PARAM]: undefined },
      })
    }
  }

  return { game, open, close }
}

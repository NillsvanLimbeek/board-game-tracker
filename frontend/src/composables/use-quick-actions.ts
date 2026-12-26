import type { ComputedRef, Ref } from 'vue'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { QUICK_ACTIONS_QUERY_PARAM } from '@/lib/constants/quick-actions'

/**
 * Which item's quick actions are open (a Game's or an Expansion's), kept in the URL (`?actions=<id>`) so the back button closes them.
 * A reload doesn't bring them back: UDrawer reports itself closed when it mounts, clearing the parameter.
 */
export function useQuickActions<T extends { id: number }>(items: Readonly<Ref<T[] | undefined>>): {
  /** The item whose quick actions are open; undefined while closed or when it isn't among `items`. */
  item: ComputedRef<T | undefined>
  open: (item: T) => void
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

  const item = computed(() => {
    if (isClosing.value)
      return undefined

    return items.value?.find(({ id }) => String(id) === openId.value)
  })

  function open({ id }: T): void {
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

  return { item, open, close }
}

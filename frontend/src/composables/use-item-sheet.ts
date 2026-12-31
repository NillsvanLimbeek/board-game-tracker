import type { ComputedRef, Ref } from 'vue'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ITEM_SHEET_QUERY_PARAM } from '@/lib/constants/item-sheet'

/**
 * Kept in the URL so the back button closes it. A reload doesn't bring it back: UDrawer
 * reports itself closed when it mounts, clearing the parameter.
 */
export function useItemSheet<T extends { id: number }>(items: Readonly<Ref<T[] | undefined>>): {
  item: ComputedRef<T | undefined>
  isOpenInUrl: ComputedRef<boolean>
  open: (item: T) => void
  close: () => void
} {
  const route = useRoute()
  const router = useRouter()

  const openId = computed(() => route.query[ITEM_SHEET_QUERY_PARAM])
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
      query: { ...route.query, [ITEM_SHEET_QUERY_PARAM]: id },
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
        query: { ...route.query, [ITEM_SHEET_QUERY_PARAM]: undefined },
      })
    }
  }

  return {
    item,
    isOpenInUrl: computed(() => openId.value !== undefined),
    open,
    close,
  }
}

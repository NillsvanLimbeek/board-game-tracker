import type { Ref } from 'vue'
import { nextTick, onScopeDispose } from 'vue'
import { useRouter } from 'vue-router'

/**
 * Scroll handling for a scroll container that stays mounted across routes.
 * The router's own scrollBehavior only moves the window, which never scrolls
 * in this app (see App.vue).
 *
 * - Push and replace navigations start the new page at the top.
 * - Back and forward navigations restore where you were on that history entry.
 * - Navigations that stay on the same path (only the query changes) don't scroll.
 */
export function useScrollRestoration(scroller: Readonly<Ref<HTMLElement | null>>): void {
  const router = useRouter()
  const history = router.options.history
  const savedScrollTops = new Map<number, number>()

  const historyPosition = (): number | undefined => history.state.position as number | undefined

  // The history entry we're on. On back/forward the browser has already moved
  // to the new entry by the time the router hears about it, so track it here.
  let currentPosition = historyPosition()
  let isBackOrForward = false

  const stopListening = history.listen((_to, _from, info) => {
    isBackOrForward = info.type === 'pop'
  })

  const removeBeforeEach = router.beforeEach(() => {
    if (currentPosition !== undefined && scroller.value)
      savedScrollTops.set(currentPosition, scroller.value.scrollTop)
  })

  const removeAfterEach = router.afterEach(async (to, from, failure) => {
    const restore = isBackOrForward
    isBackOrForward = false
    if (failure)
      return

    currentPosition = historyPosition()
    if (to.path === from.path)
      return

    await nextTick()
    if (!scroller.value)
      return

    const saved = currentPosition === undefined
      ? undefined
      : savedScrollTops.get(currentPosition)
    scroller.value.scrollTop = restore
      ? (saved ?? 0)
      : 0
  })

  onScopeDispose(() => {
    stopListening()
    removeBeforeEach()
    removeAfterEach()
  })
}

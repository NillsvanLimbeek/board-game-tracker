import type { Ref } from 'vue'
import { nextTick, onScopeDispose } from 'vue'
import { useRouter } from 'vue-router'

/** The router's own scrollBehavior only moves the window, which never scrolls in this app (ADR 0009). */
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

  // New entries reuse the positions of the forward entries they replace.
  function forgetScrollTopsAfter(position: number): void {
    for (const saved of savedScrollTops.keys()) {
      if (saved > position)
        savedScrollTops.delete(saved)
    }
  }

  const removeBeforeEach = router.beforeEach(() => {
    if (currentPosition !== undefined && scroller.value)
      savedScrollTops.set(currentPosition, scroller.value.scrollTop)
  })

  const removeAfterEach = router.afterEach(async (to, from, failure) => {
    const restore = isBackOrForward
    isBackOrForward = false
    if (failure)
      return

    const previousPosition = currentPosition
    currentPosition = historyPosition()
    const isPush = !restore && previousPosition !== undefined && currentPosition !== undefined && currentPosition > previousPosition
    if (isPush)
      forgetScrollTopsAfter(previousPosition)
    if (to.path === from.path)
      return

    await nextTick()
    if (!scroller.value)
      return

    let scrollTop = 0
    if (restore && currentPosition !== undefined)
      scrollTop = savedScrollTops.get(currentPosition) ?? 0
    scroller.value.scrollTop = scrollTop
  })

  onScopeDispose(() => {
    stopListening()
    removeBeforeEach()
    removeAfterEach()
  })
}

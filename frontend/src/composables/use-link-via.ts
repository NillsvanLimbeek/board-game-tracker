import type { Ref } from 'vue'
import { useLink, useRouter } from 'vue-router'

export function useLinkVia(to: Readonly<Ref<string>>, via: Readonly<Ref<string>>): (event: MouseEvent) => Promise<void> {
  const router = useRouter()
  const { navigate } = useLink({ to })

  return async (event) => {
    // Straight into the history, so the page in between never shows. Doing it this late keeps
    // a cancelled navigation out, and the scroll positions on the right entries.
    const removeGuard = router.beforeResolve((destination) => {
      const { history } = router.options
      if (destination.path === to.value && history.location !== via.value)
        history.push(via.value)
    })
    await navigate(event)
    removeGuard()
  }
}

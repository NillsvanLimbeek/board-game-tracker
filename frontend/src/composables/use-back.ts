import type { MaybeRefOrGetter } from 'vue'
import { toValue } from 'vue'
import { useRouter } from 'vue-router'

/** Returns a function that goes back to where this page was opened from, or to `fallback` when it was opened directly. */
export function useBack(fallback: MaybeRefOrGetter<string>): () => void {
  const router = useRouter()

  return () => {
    if (router.options.history.state.back)
      router.back()
    else
      router.replace(toValue(fallback))
  }
}

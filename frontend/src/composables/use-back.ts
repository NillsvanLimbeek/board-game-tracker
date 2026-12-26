import type { MaybeRefOrGetter } from 'vue'
import { toValue } from 'vue'
import { useRouter } from 'vue-router'

export function useBack(fallback: MaybeRefOrGetter<string>): () => void {
  const router = useRouter()

  return () => {
    if (router.options.history.state.back)
      router.back()
    else
      router.replace(toValue(fallback))
  }
}

import type { WritableComputedRef } from 'vue'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SEARCH_TAG_QUERY_PARAM, SEARCH_TEXT_QUERY_PARAM } from '@/lib/constants/search'

/**
 * Kept in the URL so going back and reloading restore it. Changes replace the history entry,
 * so going back doesn't step through letters.
 */
export function useSearch(): {
  text: WritableComputedRef<string>
  /** May not exist, as it comes from the URL. */
  tagId: WritableComputedRef<number | undefined>
  clear: () => void
} {
  const route = useRoute()
  const router = useRouter()

  function replaceQuery(params: Record<string, string | number | undefined>): void {
    router.replace({
      query: {
        ...route.query,
        ...params,
      },
    })
  }

  const text = computed({
    get: () => {
      const value = route.query[SEARCH_TEXT_QUERY_PARAM]
      if (typeof value === 'string')
        return value

      return ''
    },
    set: value => replaceQuery({ [SEARCH_TEXT_QUERY_PARAM]: value || undefined }),
  })

  const tagId = computed({
    get: () => {
      const value = route.query[SEARCH_TAG_QUERY_PARAM]
      if (typeof value === 'string')
        return Number(value)

      return undefined
    },
    set: value => replaceQuery({ [SEARCH_TAG_QUERY_PARAM]: value }),
  })

  function clear(): void {
    replaceQuery({
      [SEARCH_TEXT_QUERY_PARAM]: undefined,
      [SEARCH_TAG_QUERY_PARAM]: undefined,
    })
  }

  return { text, tagId, clear }
}

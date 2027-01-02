import type { Game } from 'contracts'
import type { MaybeRefOrGetter } from 'vue'
import { toValue } from 'vue'
import { useRouter } from 'vue-router'
import { arrangeSectionsPath, condensedRulesPath } from '@/lib/utils/page-paths'
import { useBack } from './use-back'

export function useBackFromSection(gameId: MaybeRefOrGetter<string>, game: MaybeRefOrGetter<Game | undefined>): () => void {
  const router = useRouter()
  const goBack = useBack(() => condensedRulesPath(toValue(gameId)))

  return () => {
    const nothingToArrange = toValue(game)?.sections.length === 0
    if (nothingToArrange && router.options.history.state.back === arrangeSectionsPath(toValue(gameId))) {
      const stopWaiting = router.afterEach((_to, _from, failure) => {
        stopWaiting()
        // Unsaved changes can hold it back.
        if (!failure)
          goBack()
      })
    }
    goBack()
  }
}

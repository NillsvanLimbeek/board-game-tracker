import type { Game } from 'contracts'
import type { MaybeRefOrGetter } from 'vue'
import { toValue } from 'vue'
import { useRouter } from 'vue-router'
import { useBack } from './use-back'

export function useBackFromSection(gameId: MaybeRefOrGetter<string>, game: MaybeRefOrGetter<Game | undefined>): () => void {
  const router = useRouter()
  const rulesPath = (): string => `/games/${toValue(gameId)}/condensed-rules`
  const goBack = useBack(rulesPath)

  return () => {
    const nothingToArrange = toValue(game)?.sections.length === 0
    if (nothingToArrange && router.options.history.state.back === `${rulesPath()}/arrange`) {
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

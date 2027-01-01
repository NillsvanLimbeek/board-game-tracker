import type { ComputedRef } from 'vue'
import type { LibraryMutation } from '@/lib/types/library-mutation'
import { computed } from 'vue'

/** Shows the tapped state while it's being saved, and falls back to the saved one if that fails. */
export function useSwitchState<Variables extends { active: boolean }>(
  { isPending, variables }: Pick<LibraryMutation<unknown, Variables>, 'isPending' | 'variables'>,
  saved: () => boolean,
): ComputedRef<boolean> {
  return computed(() => {
    if (isPending.value && variables.value)
      return variables.value.active

    return saved()
  })
}

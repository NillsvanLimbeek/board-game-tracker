import type { MutationOptions } from '@tanstack/vue-query'
import { useToast } from '@nuxt/ui/composables'
import { h } from 'vue'

/** Options for the mutation itself: callbacks given to `mutate` don't run once the row is gone. */
export function useSwitchErrorToast<Variables extends { id: number }>(
  mutationName: string,
  switchedName: (variables: Variables) => string,
): Pick<MutationOptions<unknown, Error, Variables>, 'mutationKey' | 'onMutate' | 'onError'> {
  const { toasts, add, remove } = useToast()
  const mutationKey = [mutationName]

  function toastIdPrefix({ id }: Variables): string {
    return `${mutationName}-${id}-`
  }

  return {
    mutationKey,
    onMutate: (variables) => {
      toasts.value
        .filter(({ id }) => String(id).startsWith(toastIdPrefix(variables)))
        .forEach(({ id }) => remove(id))
    },
    onError: (_error, variables, _onMutateResult, { client }) => {
      // Taps on one switch are saved one at a time. Only how the last one ends is worth reporting.
      const unsavedTaps = client.isMutating({
        mutationKey,
        predicate: ({ state }) => (state.variables as Variables).id === variables.id,
      })
      if (unsavedTaps > 1)
        return

      const message = `Couldn't save the switch for ${switchedName(variables)}. Try again.`
      add({
        // A new id each time: Nuxt UI neither announces a repeated one nor restarts its timer.
        id: `${toastIdPrefix(variables)}${Date.now()}`,
        // The toast's own live region is `aria-hidden`, so screen readers skip it.
        title: () => h('span', { role: 'alert' }, message),
      })
    },
  }
}

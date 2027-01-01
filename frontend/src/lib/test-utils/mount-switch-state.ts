import type { ComputedRef, Ref } from 'vue'
import { useMutation } from '@tanstack/vue-query'
import { ref } from 'vue'
import { useSwitchState } from '@/composables/use-switch-state'
import { runWithQueryClient } from './run-with-query-client'

export function mountSwitchState(save: () => Promise<unknown>): {
  saved: Ref<boolean>
  state: ComputedRef<boolean>
  tap: (active: boolean) => void
} {
  return runWithQueryClient(() => {
    const saved = ref(true)
    const mutation = useMutation<unknown, Error, { active: boolean }>({ mutationFn: save })
    return {
      saved,
      state: useSwitchState(mutation, () => saved.value),
      tap: active => mutation.mutate({ active }),
    }
  })
}

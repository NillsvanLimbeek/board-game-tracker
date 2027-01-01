import type { ComputedRef, Ref } from 'vue'
import { useMutation, VueQueryPlugin } from '@tanstack/vue-query'
import { mount } from '@vue/test-utils'
import { defineComponent, ref } from 'vue'
import { createQueryClient } from '@/api/query-client'
import { useSwitchState } from '@/composables/use-switch-state'

export function mountSwitchState(save: () => Promise<unknown>): {
  saved: Ref<boolean>
  state: ComputedRef<boolean>
  tap: (active: boolean) => void
} {
  const saved = ref(true)
  let state!: ComputedRef<boolean>
  let tap!: (active: boolean) => void
  mount(defineComponent({
    setup() {
      const mutation = useMutation<unknown, Error, { active: boolean }>({ mutationFn: save })
      state = useSwitchState(mutation, () => saved.value)
      tap = active => mutation.mutate({ active })
      return () => null
    },
  }), {
    global: {
      plugins: [
        [
          VueQueryPlugin,
          {
            queryClient: createQueryClient(),
          },
        ],
      ],
    },
  })
  return { saved, state, tap }
}

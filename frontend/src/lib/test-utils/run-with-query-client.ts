import { VueQueryPlugin } from '@tanstack/vue-query'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { createQueryClient } from '@/api/query-client'

export function runWithQueryClient<T>(composable: () => T): T {
  let result!: T
  mount(defineComponent({
    setup() {
      result = composable()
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
  return result
}

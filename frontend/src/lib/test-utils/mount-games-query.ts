import { VueQueryPlugin } from '@tanstack/vue-query'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { useGamesQuery } from '@/api/games'
import { createQueryClient } from '@/api/query-client'

export function mountGamesQuery(): ReturnType<typeof useGamesQuery> {
  let query!: ReturnType<typeof useGamesQuery>
  mount(defineComponent({
    setup() {
      query = useGamesQuery()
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
  return query
}

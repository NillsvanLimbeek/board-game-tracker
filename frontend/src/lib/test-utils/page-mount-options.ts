import type { Plugin } from 'vue'
import type { Router } from 'vue-router'
import ui from '@nuxt/ui/vue-plugin'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { createQueryClient } from '@/api/query-client'

// A type alias, not an interface: `mount` only takes types with an implicit index signature.
// eslint-disable-next-line ts/consistent-type-definitions
type PageMountOptions = {
  attachTo: HTMLElement
  global: {
    plugins: (Plugin | [Plugin, ...unknown[]])[]
  }
}

/** What a page needs to be mounted as in the app: Nuxt UI, `router` and an empty query cache. */
export function pageMountOptions(router: Router): PageMountOptions {
  return {
    attachTo: document.body,
    global: {
      plugins: [
        ui,
        router,
        [
          VueQueryPlugin,
          {
            queryClient: createQueryClient(),
          },
        ],
      ],
    },
  }
}

import type { VueWrapper } from '@vue/test-utils'
import ui from '@nuxt/ui/vue-plugin'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { flushPromises, mount } from '@vue/test-utils'
import { vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { RouterView } from 'vue-router'
import { createQueryClient } from '@/api/query-client'
import NewGamePage from '@/pages/games/new.vue'
import IndexPage from '@/pages/index.vue'
import { routerOn } from './router'

const Host = defineComponent({
  render: () => h(RouterView),
})

/**
 * Opens the add page from the dashboard, as the app does: the dashboard loads the
 * Library first, then `/games/new` is pushed on top of it. Stub the API first.
 */
export async function mountAddGame(): Promise<VueWrapper> {
  const router = await routerOn('/', [
    { path: '/', component: IndexPage },
    { path: '/games/new', component: NewGamePage },
  ])

  const wrapper = mount(Host, {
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
  })
  await flushPromises()
  await router.push('/games/new')
  await flushPromises()
  return wrapper
}

/** Submits the add form and lets the request and any navigation settle. */
export async function addToLibrary(wrapper: VueWrapper): Promise<void> {
  await wrapper.get('form').trigger('submit')
  await flushPromises()
}

/** Waits until the success screen shows that a Game was added. */
export async function waitForAdded(wrapper: VueWrapper): Promise<void> {
  await vi.waitFor(() => {
    if (!wrapper.find('[data-testid="game-added"]').exists())
      throw new Error('No Game added yet')
  })
}

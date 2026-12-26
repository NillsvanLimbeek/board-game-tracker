import type { VueWrapper } from '@vue/test-utils'
import ui from '@nuxt/ui/vue-plugin'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '@/App.vue'
import OverlayPage from './fixtures/OverlayPage.vue'

export async function mountApp(): Promise<VueWrapper> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: OverlayPage },
    ],
  })
  router.push('/')
  await router.isReady()

  return mount(App, {
    attachTo: document.body,
    global: {
      plugins: [ui, router],
    },
  })
}

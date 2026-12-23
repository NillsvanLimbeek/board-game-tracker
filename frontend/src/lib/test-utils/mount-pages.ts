import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { RouterView } from 'vue-router'
import GamePage from '@/pages/games/[id].vue'
import NewGamePage from '@/pages/games/new.vue'
import IndexPage from '@/pages/index.vue'
import { pageMountOptions } from './page-mount-options'
import { routerOn } from './router'

const Host = defineComponent({
  render: () => h(RouterView),
})

/** Mounts the app's pages with `path` opened directly, so navigating between them works. Stub the API first. */
export async function mountPages(path: string): Promise<VueWrapper> {
  const router = await routerOn(path, [
    { path: '/', component: IndexPage },
    { path: '/games/new', component: NewGamePage },
    { path: '/games/:id', component: GamePage },
  ])

  const wrapper = mount(Host, pageMountOptions(router))
  await flushPromises()
  return wrapper
}

/** Navigates the mounted app to `path`. */
export async function goTo(wrapper: VueWrapper, path: string): Promise<void> {
  await wrapper.vm.$router.push(path)
  await flushPromises()
}

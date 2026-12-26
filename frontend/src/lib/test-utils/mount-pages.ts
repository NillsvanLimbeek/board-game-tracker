import type { VueWrapper } from '@vue/test-utils'
import type { Mock } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { RouterView } from 'vue-router'
import CondensedRulesPage from '@/pages/games/[id].condensed-rules.vue'
import EditGamePage from '@/pages/games/[id].edit.vue'
import GamePage from '@/pages/games/[id].vue'
import NewGamePage from '@/pages/games/new.vue'
import IndexPage from '@/pages/index.vue'
import SearchPage from '@/pages/search.vue'
import { waitForTitle } from './game-page'
import { stubGamesApi } from './games-api'
import { pageMountOptions } from './page-mount-options'
import { routerOn } from './router'

const Host = defineComponent({
  render: () => h(RouterView),
})

/** Mounts the app's pages with `path` opened directly, so navigating between them works. Stub the API first. */
export async function mountPages(path: string): Promise<VueWrapper> {
  const router = await routerOn(path, [
    { path: '/', component: IndexPage },
    { path: '/search', component: SearchPage },
    { path: '/games/new', component: NewGamePage },
    { path: '/games/:id', component: GamePage },
    { path: '/games/:id/edit', component: EditGamePage },
    { path: '/games/:id/condensed-rules', component: CondensedRulesPage },
    {
      path: '/games/:id/condensed-rules/new',
      component: () => import('@/pages/games/[id].condensed-rules.new.vue'),
    },
    {
      path: '/games/:id/condensed-rules/:sectionId',
      component: () => import('@/pages/games/[id].condensed-rules.[sectionId].vue'),
    },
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

/** Opens the page of the only Game in a Library, then closes the app, so this device has a last-opened Game: id 1. */
export async function openGameEarlier(fetchMock: Mock<typeof fetch>): Promise<void> {
  stubGamesApi(fetchMock, ['Brass'])
  const wrapper = await mountPages('/games/1')
  await waitForTitle(wrapper, 'Brass')
  wrapper.unmount()
}

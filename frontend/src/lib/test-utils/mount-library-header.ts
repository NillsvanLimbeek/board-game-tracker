import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import ui from '@nuxt/ui/vue-plugin'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import LibraryHeader from '@/components/library-header/LibraryHeader.vue'
import StubPage from './fixtures/StubPage.vue'

export function mountLibraryHeader(gameCount?: number): VueWrapper {
  return mount(LibraryHeader, {
    props: { gameCount },
    global: {
      plugins: [
        ui,
        createRouter({
          history: createMemoryHistory(),
          routes: [
            { path: '/:path(.*)', component: StubPage },
          ],
        }),
      ],
    },
  })
}

export function libraryCount(wrapper: VueWrapper): string | undefined {
  const count = wrapper.find('[data-testid="library-count"]')
  if (count.exists())
    return count.text()

  return undefined
}

export function addGameButton(wrapper: VueWrapper): DOMWrapper<Element> {
  return wrapper.find('header [aria-label="Add a game"]')
}

import type { VueWrapper } from '@vue/test-utils'
import ui from '@nuxt/ui/vue-plugin'
import { mount } from '@vue/test-utils'
import LibraryHeader from '@/components/library-header/LibraryHeader.vue'

/** Mounts the Library's header with `gameCount` Games; leave it out for a Library still loading or failed. */
export function mountLibraryHeader(gameCount?: number) {
  return mount(LibraryHeader, {
    props: { gameCount },
    global: {
      plugins: [ui],
    },
  })
}

/** The header's count of Games shown ("3 games"), or undefined before the Library loads. */
export function libraryCount(wrapper: VueWrapper) {
  const count = wrapper.find('[data-testid="library-count"]')
  return count.exists()
    ? count.text()
    : undefined
}

/** The header's button for adding a Game, found by its accessible name. */
export function addGameButton(wrapper: VueWrapper) {
  return wrapper.find('header button[aria-label="Add a game"]')
}

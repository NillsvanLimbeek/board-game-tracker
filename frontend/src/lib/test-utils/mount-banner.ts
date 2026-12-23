import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import type { Game } from 'contracts'
import ui from '@nuxt/ui/vue-plugin'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import GameHeader from '@/components/game-header/GameHeader.vue'
import HeroCard from '@/components/hero-card/HeroCard.vue'
import StubPage from './fixtures/StubPage.vue'
import { routerOn } from './router'

/** Mounts the header of the Game page. */
export function mountGameHeader(game: Game): VueWrapper {
  return mount(GameHeader, {
    props: { game },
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

/** Mounts the dashboard's card for the last-opened Game. */
export async function mountHeroCard(game: Game): Promise<VueWrapper> {
  const router = await routerOn('/', [
    { path: '/:path(.*)', component: StubPage },
  ])

  return mount(HeroCard, {
    props: { game },
    global: {
      plugins: [ui, router],
    },
  })
}

/** The colour the banner is drawn in, as a CSS value. */
export function bannerColor(wrapper: VueWrapper): string {
  return (wrapper.element as HTMLElement).style.getPropertyValue('--color-game')
}

/** The pills on the banner, in order. */
export function pills(wrapper: VueWrapper): DOMWrapper<Element>[] {
  return wrapper.findAll('[data-testid="banner-pill"]')
}

/** The large coin at the banner's right edge. */
export function coin(wrapper: VueWrapper): Omit<DOMWrapper<Element>, 'exists'> {
  return wrapper.get('[data-testid="game-coin"]')
}

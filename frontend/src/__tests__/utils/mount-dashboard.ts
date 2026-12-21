import type { VueWrapper } from '@vue/test-utils'
import type { ListGamesResponse } from 'shared'
import type { Mock } from 'vitest'
import ui from '@nuxt/ui/vue-plugin'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { flushPromises, mount } from '@vue/test-utils'
import { vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createQueryClient } from '@/api/query-client'
import IndexPage from '@/pages/index.vue'
import { jsonResponse } from './fetch'

/** Games in the shape `GET /api/games` returns, one per name. */
export function gamesNamed(...names: string[]): ListGamesResponse {
  return names.map((name, index) => ({ id: index + 1, name, difficulty: null }))
}

/**
 * Mounts the dashboard on `/`, with the API answering `GET /api/games` with `games`.
 * Resolves once the Games have been fetched and rendered.
 */
export async function mountDashboard(fetchMock: Mock<typeof fetch>, games: ListGamesResponse) {
  fetchMock.mockResolvedValue(jsonResponse(games))

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: IndexPage },
    ],
  })
  router.push('/')
  await router.isReady()

  const wrapper = mount(IndexPage, {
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
  await vi.waitFor(() => {
    if (libraryCount(wrapper) === undefined)
      throw new Error('The Library has not loaded yet')
  })
  await flushPromises()
  return wrapper
}

type Dashboard = Awaited<ReturnType<typeof mountDashboard>>

/** The header's count of Games shown ("3 games"), or undefined before the Library loads. */
export function libraryCount(wrapper: VueWrapper) {
  const count = wrapper.find('[data-testid="library-count"]')
  return count.exists()
    ? count.text()
    : undefined
}

/** The Game names in the order the dashboard lists them. */
export function listedNames(wrapper: Dashboard) {
  return wrapper.findAll('[data-testid="game-name"]').map(name => name.text())
}

/** The theme colour class (`bg-tile-*`) on the letter tile of the Game called `name`. */
export function tileColor(wrapper: Dashboard, name: string) {
  const row = wrapper.findAll('[data-testid="game-row"]')
    .find(row => row.find('[data-testid="game-name"]').text() === name)
  if (!row)
    throw new Error(`No row for ${name}`)
  return row.find('[data-testid="game-tile"]').classes().find(cls => cls.startsWith('bg-tile-'))
}

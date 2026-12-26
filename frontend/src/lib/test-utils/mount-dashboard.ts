import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import type { ListGamesResponse } from 'contracts'
import type { Mock } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { vi } from 'vitest'
import IndexPage from '@/pages/index.vue'
import { jsonResponse } from './fetch'
import StubPage from './fixtures/StubPage.vue'
import { libraryCount } from './mount-library-header'
import { pageMountOptions } from './page-mount-options'
import { routerOn } from './router'

/** Games in the shape `GET /api/games` returns, one per name. */
export function gamesNamed(...names: string[]): ListGamesResponse {
  return names.map((name, index) => ({
    id: index + 1,
    name,
    difficulty: null,
    tags: [],
    expansions: [],
    sections: [],
  }))
}

/** Mounts the dashboard on `/`, without waiting for the Games to load. */
async function mountIndexPage(): Promise<VueWrapper> {
  const router = await routerOn('/', [
    { path: '/', component: IndexPage },
    { path: '/games/new', component: StubPage },
    { path: '/games/:id', component: StubPage },
  ])

  return mount(IndexPage, pageMountOptions(router))
}

/** Resolves once the Games have been fetched and rendered. */
async function waitForLibrary(wrapper: VueWrapper): Promise<void> {
  await vi.waitFor(() => {
    if (libraryCount(wrapper) === undefined)
      throw new Error('The Library has not loaded yet')
  })
  await flushPromises()
}

/**
 * Mounts the dashboard on `/`, with the API answering `GET /api/games` with `games`.
 * Resolves once the Games have been fetched and rendered.
 */
export async function mountDashboard(fetchMock: Mock<typeof fetch>, games: ListGamesResponse): Promise<VueWrapper> {
  fetchMock.mockResolvedValue(jsonResponse(games))
  return mountLoadedDashboard()
}

/** Mounts the dashboard on `/` and resolves once the Games are rendered. Stub the API first. */
export async function mountLoadedDashboard(): Promise<VueWrapper> {
  const wrapper = await mountIndexPage()
  await waitForLibrary(wrapper)
  return wrapper
}

/** Mounts the dashboard on `/` with `GET /api/games` never answering, so the Library stays loading. */
export async function mountLoadingDashboard(fetchMock: Mock<typeof fetch>): Promise<VueWrapper> {
  fetchMock.mockReturnValue(new Promise(() => {}))

  const wrapper = await mountIndexPage()
  await flushPromises()
  return wrapper
}

/** Mounts the dashboard on `/` with `GET /api/games` unanswered until `answer` is called, which resolves once the Games are rendered. */
export async function mountWaitingDashboard(fetchMock: Mock<typeof fetch>): Promise<{
  wrapper: VueWrapper
  answer: (games: ListGamesResponse) => Promise<void>
}> {
  const { promise, resolve } = Promise.withResolvers<Response>()
  fetchMock.mockReturnValue(promise)

  const wrapper = await mountIndexPage()
  await flushPromises()
  return {
    wrapper,
    answer: async (games) => {
      resolve(jsonResponse(games))
      await waitForLibrary(wrapper)
    },
  }
}

/** Mounts the dashboard on `/` with `GET /api/games` failing with a client error, which is not retried. */
export async function mountFailedDashboard(fetchMock: Mock<typeof fetch>): Promise<VueWrapper> {
  fetchMock.mockResolvedValue(jsonResponse({ error: 'Not found' }, 404))

  const wrapper = await mountIndexPage()
  await vi.waitFor(() => {
    if (fetchMock.mock.calls.length === 0)
      throw new Error('The Library has not been requested yet')
  })
  await flushPromises()
  return wrapper
}

/** The empty Library's icon, copy and button; it doesn't exist unless the Library is empty. */
export function emptyLibrary(wrapper: VueWrapper): DOMWrapper<Element> {
  return wrapper.find('[data-testid="library-empty"]')
}

/** The empty Library's button for adding a first Game. */
export function addFirstGameButton(wrapper: VueWrapper): DOMWrapper<Element> {
  return wrapper.find('[data-testid="library-empty"] a[href="/games/new"]')
}

/** The Game names in the order the dashboard lists them. */
export function listedNames(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[data-testid="game-name"]').map(name => name.text())
}

/** The row of the Game called `name`. */
function gameRow(wrapper: VueWrapper, name: string): DOMWrapper<Element> {
  const row = wrapper.findAll('[data-testid="game-row"]')
    .find(row => row.find('[data-testid="game-name"]').text() === name)
  if (!row)
    throw new Error(`No row for ${name}`)
  return row
}

/** Taps the row of the Game called `name`, on its name. */
export async function tapRow(wrapper: VueWrapper, name: string): Promise<void> {
  await gameRow(wrapper, name).get('[data-testid="game-name"]').trigger('click')
  await flushPromises()
}

/** The theme colour class (`bg-tile-*`) on the letter tile of the Game called `name`. */
export function tileColor(wrapper: VueWrapper, name: string): string | undefined {
  return tileColorIn(gameRow(wrapper, name))
}

/** The theme colour class (`bg-tile-*`) on the one letter tile inside `container`. */
export function tileColorIn(container: Pick<DOMWrapper<Element>, 'get'>): string | undefined {
  return container.get('[data-testid="game-tile"]').classes().find(cls => cls.startsWith('bg-tile-'))
}

/** The Game on the hero card; undefined while there's no card. */
export function heroGame(wrapper: VueWrapper): string | undefined {
  const card = wrapper.find('[data-testid="hero-card"]')
  if (card.exists())
    return card.get('h2').text()

  return undefined
}

/** Whether a placeholder stands in for the hero card. */
export function hasHeroPlaceholder(wrapper: VueWrapper): boolean {
  return wrapper.find('[data-testid="hero-card-skeleton"]').exists()
}

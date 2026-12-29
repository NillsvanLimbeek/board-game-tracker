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

export function gamesNamed(...names: string[]): ListGamesResponse {
  return names.map((name, index) => ({
    id: index + 1,
    name,
    minPlayers: null,
    maxPlayers: null,
    difficulty: null,
    tags: [],
    expansions: [],
    sections: [],
    houseRules: [],
  }))
}

async function mountIndexPage(): Promise<VueWrapper> {
  const router = await routerOn('/', [
    { path: '/', component: IndexPage },
    { path: '/games/new', component: StubPage },
    { path: '/games/:id', component: StubPage },
  ])

  return mount(IndexPage, pageMountOptions(router))
}

async function waitForLibrary(wrapper: VueWrapper): Promise<void> {
  await vi.waitFor(() => {
    if (libraryCount(wrapper) === undefined)
      throw new Error('The Library has not loaded yet')
  })
  await flushPromises()
}

export async function mountDashboard(fetchMock: Mock<typeof fetch>, games: ListGamesResponse): Promise<VueWrapper> {
  fetchMock.mockResolvedValue(jsonResponse(games))
  return mountLoadedDashboard()
}

/** Stub the API first. */
export async function mountLoadedDashboard(): Promise<VueWrapper> {
  const wrapper = await mountIndexPage()
  await waitForLibrary(wrapper)
  return wrapper
}

export async function mountLoadingDashboard(fetchMock: Mock<typeof fetch>): Promise<VueWrapper> {
  fetchMock.mockReturnValue(new Promise(() => {}))

  const wrapper = await mountIndexPage()
  await flushPromises()
  return wrapper
}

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

/** A client error isn't retried. */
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

export function emptyLibrary(wrapper: VueWrapper): DOMWrapper<Element> {
  return wrapper.find('[data-testid="library-empty"]')
}

export function addFirstGameButton(wrapper: VueWrapper): DOMWrapper<Element> {
  return wrapper.find('[data-testid="library-empty"] a[href="/games/new"]')
}

export function listedNames(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[data-testid="game-name"]').map(name => name.text())
}

function gameRow(wrapper: VueWrapper, name: string): DOMWrapper<Element> {
  const row = wrapper.findAll('[data-testid="game-row"]')
    .find(row => row.find('[data-testid="game-name"]').text() === name)
  if (!row)
    throw new Error(`No row for ${name}`)
  return row
}

export async function tapRow(wrapper: VueWrapper, name: string): Promise<void> {
  await gameRow(wrapper, name).get('[data-testid="game-name"]').trigger('click')
  await flushPromises()
}

export function tileColor(wrapper: VueWrapper, name: string): string | undefined {
  return tileColorIn(gameRow(wrapper, name))
}

export function tileColorIn(container: Pick<DOMWrapper<Element>, 'get'>): string | undefined {
  return container.get('[data-testid="game-tile"]').classes().find(cls => cls.startsWith('bg-tile-'))
}

export function heroGame(wrapper: VueWrapper): string | undefined {
  const card = wrapper.find('[data-testid="hero-card"]')
  if (card.exists())
    return card.get('h2').text()

  return undefined
}

export function hasHeroPlaceholder(wrapper: VueWrapper): boolean {
  return wrapper.find('[data-testid="hero-card-skeleton"]').exists()
}

import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import type { Mock } from 'vitest'
import type { LibraryGame } from './games-api'
import { flushPromises } from '@vue/test-utils'
import { stubGamesApi } from './games-api'
import { mountPages } from './mount-pages'

/** A Library with names that share words, and Tags and Expansions on some of them. */
const SEARCHABLE_LIBRARY: LibraryGame[] = [
  { name: 'Wingspan' },
  {
    name: 'Spirit Island',
    tags: ['Co-op', 'Solo'],
    expansions: ['Jagged Earth'],
  },
  {
    name: 'Forbidden Island',
    tags: ['Co-op'],
  },
  {
    name: 'Cascadia',
    tags: ['Solo'],
  },
]

/** Opens the app on `url`, with Wingspan, Spirit Island, Forbidden Island and Cascadia in the Library. */
export async function openSearch(fetchMock: Mock<typeof fetch>, url = '/search'): Promise<VueWrapper> {
  stubGamesApi(fetchMock, SEARCHABLE_LIBRARY)
  const wrapper = await mountPages(url)
  await settle()
  return wrapper
}

/** Lets the stubbed API answer, and the page render what it answered. */
async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve))
  await flushPromises()
}

/** The bottom bar's search button; it doesn't exist while the Library is empty. */
export function searchButton(wrapper: VueWrapper): DOMWrapper<Element> {
  return wrapper.find('nav a[aria-label="Search"]')
}

export function searchField(wrapper: VueWrapper): DOMWrapper<HTMLInputElement> {
  return wrapper.find<HTMLInputElement>('input[placeholder="Search games"]')
}

export function searchFieldHasFocus(wrapper: VueWrapper): boolean {
  return document.activeElement === searchField(wrapper).element
}

/** Replaces the text in the search field. */
export async function typeSearch(wrapper: VueWrapper, text: string): Promise<void> {
  await searchField(wrapper).setValue(text)
  await flushPromises()
}

/** The heading above the results, or undefined while there are none. */
export function resultsHeading(wrapper: VueWrapper): string | undefined {
  const heading = wrapper.find('h2[data-testid="results-heading"]')
  if (heading.exists())
    return heading.text()

  return undefined
}

/** The highlighted parts of the Games' names in the results, in order. */
export function highlights(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[data-testid="game-name"] mark').map(mark => mark.text())
}

/** The lines naming the Expansion a Game was found through, in order. */
export function viaLines(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[data-testid="game-subtitle"]').map(line => line.text())
}

/** The highlighted parts of {@link viaLines}, in order. */
export function viaHighlights(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[data-testid="game-subtitle"] mark').map(mark => mark.text())
}

/** Whether the page says that nothing matches. */
export function saysNoMatch(wrapper: VueWrapper): boolean {
  return wrapper.text().includes('No games match')
}

import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import type { Mock } from 'vitest'
import type { LibraryGame } from './games-api'
import { flushPromises } from '@vue/test-utils'
import { stubGamesApi } from './games-api'
import { mountPages } from './mount-pages'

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

export async function openSearch(fetchMock: Mock<typeof fetch>, url = '/search'): Promise<VueWrapper> {
  stubGamesApi(fetchMock, SEARCHABLE_LIBRARY)
  const wrapper = await mountPages(url)
  await settle()
  return wrapper
}

async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve))
  await flushPromises()
}

export function searchButton(wrapper: VueWrapper): DOMWrapper<Element> {
  return wrapper.find('nav a[aria-label="Search"]')
}

export function searchField(wrapper: VueWrapper): DOMWrapper<HTMLInputElement> {
  return wrapper.find<HTMLInputElement>('input[placeholder="Search games"]')
}

export function searchFieldHasFocus(wrapper: VueWrapper): boolean {
  return document.activeElement === searchField(wrapper).element
}

export async function typeSearch(wrapper: VueWrapper, text: string): Promise<void> {
  await searchField(wrapper).setValue(text)
  await flushPromises()
}

export function resultsHeading(wrapper: VueWrapper): string | undefined {
  const heading = wrapper.find('h2[data-testid="results-heading"]')
  if (heading.exists())
    return heading.text()

  return undefined
}

export function highlights(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[data-testid="game-name"] mark').map(mark => mark.text())
}

export function viaLines(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[data-testid="game-subtitle"]').map(line => line.text())
}

export function viaHighlights(wrapper: VueWrapper): string[] {
  return wrapper.findAll('[data-testid="game-subtitle"] mark').map(mark => mark.text())
}

export function saysNoMatch(wrapper: VueWrapper): boolean {
  return wrapper.text().includes('No games match')
}

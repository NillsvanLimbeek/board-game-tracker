import type { VueWrapper } from '@vue/test-utils'
import { vi } from 'vitest'

export async function waitForTitle(wrapper: VueWrapper, title: string): Promise<void> {
  await vi.waitFor(() => {
    const heading = wrapper.find('h1')
    if (!heading.exists() || heading.text() !== title)
      throw new Error(`The page is not headed by ${title} yet`)
  })
}

export function hasHeaderPlaceholder(wrapper: VueWrapper): boolean {
  return wrapper.find('[data-testid="game-header-skeleton"]').exists()
}

import type { VueWrapper } from '@vue/test-utils'
import { vi } from 'vitest'
import { mountPages } from './mount-pages'
import { goTo } from './router'

/** Through the dashboard, as in the app, so the Library is loaded first. */
export async function mountAddGame(): Promise<VueWrapper> {
  const wrapper = await mountPages('/')
  await goTo(wrapper, '/games/new')
  return wrapper
}

export async function waitForAdded(wrapper: VueWrapper): Promise<void> {
  await vi.waitFor(() => {
    if (!wrapper.find('[data-testid="game-added"]').exists())
      throw new Error('No Game added yet')
  })
}

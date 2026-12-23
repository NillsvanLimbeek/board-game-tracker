import type { VueWrapper } from '@vue/test-utils'
import { vi } from 'vitest'
import { goTo, mountPages } from './mount-pages'

/**
 * Opens the add page from the dashboard, as the app does: the dashboard loads the
 * Library first, then `/games/new` is pushed on top of it. Stub the API first.
 */
export async function mountAddGame(): Promise<VueWrapper> {
  const wrapper = await mountPages('/')
  await goTo(wrapper, '/games/new')
  return wrapper
}

/** Waits until the success screen shows that a Game was added. */
export async function waitForAdded(wrapper: VueWrapper): Promise<void> {
  await vi.waitFor(() => {
    if (!wrapper.find('[data-testid="game-added"]').exists())
      throw new Error('No Game added yet')
  })
}

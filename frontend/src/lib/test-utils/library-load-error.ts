import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { vi } from 'vitest'

/** Longer than a failing query spends on its retries. */
const QUERY_RETRIES_MS = 10_000

/** The error shown in place of the Library; it doesn't exist unless loading failed. */
export function libraryLoadError(wrapper: VueWrapper): DOMWrapper<Element> {
  return wrapper.find('[data-testid="library-load-error"]')
}

/** The lines of the error's "Details for future me" panel. */
export function errorDetails(wrapper: VueWrapper): string[] {
  return libraryLoadError(wrapper).findAll('[data-testid="error-details"] p').map(line => line.text())
}

/** Runs `mountPage`, skipping the wait for the failing query's retries. Stub the API to fail first. */
export async function mountUntilRetriesFail(mountPage: () => Promise<VueWrapper>): Promise<VueWrapper> {
  vi.useFakeTimers()
  try {
    const wrapper = await mountPage()
    await vi.advanceTimersByTimeAsync(QUERY_RETRIES_MS)
    return wrapper
  }
  finally {
    vi.useRealTimers()
    await flushPromises()
  }
}

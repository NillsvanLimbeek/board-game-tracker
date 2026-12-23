import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach } from 'vitest'

/**
 * Unmounts what each test mounted. Call it below the spec's own `afterEach`: hooks run last
 * to first, so this unmounts before that one empties the page.
 */
export function unmountPagesAfterEach(): void {
  enableAutoUnmount(afterEach)
}

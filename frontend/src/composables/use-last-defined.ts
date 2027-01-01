import type { ComputedRef } from 'vue'
import { computed } from 'vue'

/**
 * For an editor, so it stays open when the item it's about disappears from the Library,
 * such as when it's deleted on another device.
 */
export function useLastDefined<T>(source: () => T | undefined): ComputedRef<T | undefined> {
  return computed<T | undefined>(previous => source() ?? previous)
}

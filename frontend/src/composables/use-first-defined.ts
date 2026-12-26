import type { ShallowRef } from 'vue'
import { shallowRef, watch } from 'vue'

/**
 * The first value that `source` has, kept from then on. For a form, so what was typed stays when
 * the item it's about disappears from the Library, such as when it's deleted on another device.
 */
export function useFirstDefined<T>(source: () => T | undefined): Readonly<ShallowRef<T | undefined>> {
  const first = shallowRef<T>()
  watch(source, (value) => {
    first.value ??= value
  }, { immediate: true })
  return first
}

import { reactive } from 'vue'

/** ADR 0014 */
export function useEditorFields<T extends object>(opened: T): {
  saved: T
  state: T
  followNewest: (newest: T) => void
} {
  const saved = reactive({ ...opened }) as T
  const state = reactive({ ...opened }) as T

  function followNewest(newest: T): void {
    for (const field of Object.keys(newest) as (keyof T)[]) {
      if (state[field] === saved[field])
        state[field] = newest[field]
      saved[field] = newest[field]
    }
  }

  return { saved, state, followNewest }
}

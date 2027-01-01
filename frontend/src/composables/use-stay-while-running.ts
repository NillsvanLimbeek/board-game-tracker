import { onScopeDispose } from 'vue'
import { useRouter } from 'vue-router'

/** Back would close the sheet or leave the page while the action can still fail. */
export function useStayWhileRunning<Args extends unknown[], Result>(
  action: (...args: Args) => Promise<Result>,
): (...args: Args) => Promise<Result> {
  let running = false
  onScopeDispose(useRouter().beforeEach(() => !running))

  return async (...args) => {
    running = true
    try {
      return await action(...args)
    }
    finally {
      running = false
    }
  }
}

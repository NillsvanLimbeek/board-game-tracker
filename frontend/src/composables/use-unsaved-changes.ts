import type { Ref } from 'vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

/** Holds back leaving the page while it has unsaved changes, and asks first. */
export function useUnsavedChanges({ hasChanges, isSaving }: {
  hasChanges: () => boolean
  isSaving: () => boolean
}): {
  /** Whether to ask if the changes can be discarded. */
  asking: Ref<boolean>
  stay: () => void
  /** Lets the next navigation through, after saving or discarding the changes. */
  allowLeaving: () => void
} {
  const asking = ref(false)
  let mayLeave = false

  onBeforeRouteLeave(() => {
    if (mayLeave)
      return true
    if (isSaving())
      return false
    if (!hasChanges())
      return true
    // Going back while it asks closes the question.
    asking.value = !asking.value
    return false
  })

  // Closing or reloading the tab can only be held back with the browser's own question.
  function onBeforeUnload(event: BeforeUnloadEvent): void {
    if (hasChanges() && !mayLeave)
      event.preventDefault()
  }
  onMounted(() => window.addEventListener('beforeunload', onBeforeUnload))
  onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload))

  return {
    asking,
    stay: () => {
      asking.value = false
    },
    allowLeaving: () => {
      mayLeave = true
    },
  }
}

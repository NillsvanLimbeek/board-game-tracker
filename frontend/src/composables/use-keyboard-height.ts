import type { Ref } from 'vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'

/** How much of the bottom of the page the on-screen keyboard covers, in px. */
export function useKeyboardHeight(): Readonly<Ref<number>> {
  const height = ref(0)
  const viewport = window.visualViewport

  function update(): void {
    if (!viewport)
      return

    // Zooming in makes the visual viewport smaller too.
    if (viewport.scale === 1)
      height.value = Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop))
    else
      height.value = 0
  }

  onMounted(() => {
    update()
    viewport?.addEventListener('resize', update)
    viewport?.addEventListener('scroll', update)
  })
  onBeforeUnmount(() => {
    viewport?.removeEventListener('resize', update)
    viewport?.removeEventListener('scroll', update)
  })

  return height
}

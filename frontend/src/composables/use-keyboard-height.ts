import type { Ref } from 'vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useKeyboardHeight(): Readonly<Ref<number>> {
  const height = ref(0)
  const viewport = window.visualViewport

  function update(): void {
    // Zooming in makes the visual viewport smaller too.
    if (viewport) {
      height.value = viewport.scale === 1
        ? Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop))
        : 0
    }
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

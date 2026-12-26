import { onBeforeUnmount, onMounted } from 'vue'

export function useOnScroll(update: () => void): void {
  // Scroll events don't bubble, but capturing them on the document catches those of `[data-app-content]` (ADR 0009).
  const options = { capture: true, passive: true }

  onMounted(() => {
    update()
    document.addEventListener('scroll', update, options)
    window.addEventListener('resize', update)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('scroll', update, options)
    window.removeEventListener('resize', update)
  })
}

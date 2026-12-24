import { onBeforeUnmount, onMounted } from 'vue'

/** Calls `update` once mounted, and again whenever the page scrolls or the window is resized. */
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

import { useToast } from '@nuxt/ui/composables'
import { h } from 'vue'

export function useErrorToast(): (message: string, options?: { id?: string }) => void {
  const { add } = useToast()

  return (message, options) => {
    add({
      ...options,
      // The toast's own live region is `aria-hidden`, so screen readers skip it.
      title: () => h('span', { role: 'alert' }, message),
    })
  }
}

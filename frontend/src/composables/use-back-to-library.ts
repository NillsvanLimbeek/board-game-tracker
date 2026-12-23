import { useRouter } from 'vue-router'

/** Returns a function that goes back to where this page was opened from, or to the Library when it was opened directly. */
export function useBackToLibrary(): () => void {
  const router = useRouter()

  return () => {
    if (router.options.history.state.back)
      router.back()
    else
      router.replace('/')
  }
}

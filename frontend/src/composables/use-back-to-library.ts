import { useBack } from './use-back'

/** Returns a function that goes back to where this page was opened from, or to the Library when it was opened directly. */
export function useBackToLibrary(): () => void {
  return useBack('/')
}

import { useBack } from './use-back'

export function useBackToLibrary(): () => void {
  return useBack('/')
}

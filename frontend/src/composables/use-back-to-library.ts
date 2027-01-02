import { libraryPath } from '@/lib/utils/page-paths'
import { useBack } from './use-back'

export function useBackToLibrary(): () => void {
  return useBack(libraryPath())
}

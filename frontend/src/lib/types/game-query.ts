import type { Game } from 'contracts'
import type { ComputedRef } from 'vue'

export interface GameQuery {
  game: ComputedRef<Game | undefined>
  games: ComputedRef<Game[] | undefined>
  mayStillLoad: ComputedRef<boolean>
  loadFailed: ComputedRef<boolean>
  retry: () => void
}

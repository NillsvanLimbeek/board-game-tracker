import { LAST_OPENED_GAME_STORAGE_KEY } from '@/lib/constants/last-opened'

/** That Game may have been deleted since. */
export function lastOpenedGameId(): number | undefined {
  const id = localStorage.getItem(LAST_OPENED_GAME_STORAGE_KEY)
  if (id === null)
    return undefined

  return Number(id)
}

export function rememberLastOpenedGame(id: number): void {
  localStorage.setItem(LAST_OPENED_GAME_STORAGE_KEY, String(id))
}

import { LAST_OPENED_GAME_STORAGE_KEY } from '@/lib/constants/last-opened'

/**
 * The id of the Game last opened on this device; undefined when none has been opened yet.
 * That Game may have been deleted since.
 */
export function lastOpenedGameId(): number | undefined {
  const id = localStorage.getItem(LAST_OPENED_GAME_STORAGE_KEY)
  if (id === null)
    return undefined

  return Number(id)
}

/** Remembers the Game with this id as the one last opened on this device. */
export function rememberLastOpenedGame(id: number): void {
  localStorage.setItem(LAST_OPENED_GAME_STORAGE_KEY, String(id))
}

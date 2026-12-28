import type { Game } from 'contracts'

export function playerCountLabel({ minPlayers, maxPlayers }: Pick<Game, 'minPlayers' | 'maxPlayers'>): string | undefined {
  if (minPlayers === null || maxPlayers === null)
    return undefined
  if (minPlayers !== maxPlayers)
    return `${minPlayers}–${maxPlayers} players`
  if (minPlayers === 1)
    return 'Solo'

  return `${minPlayers} players`
}

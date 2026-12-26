import type { Game } from 'contracts'

export function gameWith(details: Partial<Game> = {}): Game {
  return {
    id: 1,
    name: 'Too Many Bones',
    difficulty: null,
    tags: [],
    expansions: [],
    sections: [],
    ...details,
  }
}

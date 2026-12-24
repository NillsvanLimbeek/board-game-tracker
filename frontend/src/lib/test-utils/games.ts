import type { Game } from 'contracts'

/** A Game without Tags, Expansions or a Difficulty, except for what `details` sets. */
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

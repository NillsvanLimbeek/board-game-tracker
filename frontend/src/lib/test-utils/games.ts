import type { Game } from 'contracts'

export function gameWith(details: Partial<Game> = {}): Game {
  return {
    id: 1,
    name: 'Too Many Bones',
    minPlayers: null,
    maxPlayers: null,
    difficulty: null,
    tags: [],
    expansions: [],
    sections: [],
    houseRules: [],
    ...details,
  }
}

export function gameWithCondensedRules(details: Partial<Game> = {}): Game {
  return gameWith({
    sections: [
      {
        id: 1,
        heading: 'Setup',
        text: '',
        expansionId: null,
      },
    ],
    ...details,
  })
}

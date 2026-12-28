// Replaces everything in the LOCAL D1 database with a sample Library, for trying the
// app out by hand:
//   pnpm db:seed:local
// This wipes local data first. See lib/local-db.ts for why it can't touch the remote
// database.
import process from 'node:process'
import { refuseOptions, resetLocalDb } from './lib/local-db.ts'

// Picked to exercise the dashboard list: mixed case, punctuation, a leading digit, a
// name long enough to truncate, several Games sharing a first letter, and Games with
// and without a player count and a Difficulty (approximate BoardGameGeek weights).
const SAMPLE_GAMES = [
  {
    name: 'Spirit Island',
    minPlayers: 1,
    maxPlayers: 4,
    difficulty: 4.07,
  },
  {
    name: 'Cascadia',
    minPlayers: 1,
    maxPlayers: 4,
    difficulty: 1.85,
  },
  {
    name: 'Too Many Bones',
    minPlayers: 1,
    maxPlayers: 4,
    difficulty: 3.87,
  },
  {
    name: 'Under Falling Skies',
    minPlayers: 1,
    maxPlayers: 1,
    difficulty: 2.08,
  },
  { name: 'Dungeon Pages: Underboss', minPlayers: 1, maxPlayers: 1 },
  {
    name: 'Everdell',
    minPlayers: 1,
    maxPlayers: 4,
    difficulty: 2.82,
  },
  {
    name: 'Gloomhaven: Jaws of the Lion',
    minPlayers: 1,
    maxPlayers: 4,
    difficulty: 3.6,
  },
  {
    name: 'Brass: Birmingham',
    minPlayers: 2,
    maxPlayers: 4,
    difficulty: 3.87,
  },
  { name: 'Arkham Horror: The Card Game', difficulty: 3.47 },
  {
    name: 'Sprawlopolis',
    minPlayers: 1,
    maxPlayers: 4,
    difficulty: 1.59,
  },
  {
    name: 'Sky team',
    minPlayers: 2,
    maxPlayers: 2,
    difficulty: 2.0,
  },
  {
    name: 'Ark Nova',
    minPlayers: 1,
    maxPlayers: 4,
    difficulty: 3.77,
  },
  {
    name: '7 Wonders Duel',
    minPlayers: 2,
    maxPlayers: 2,
    difficulty: 2.22,
  },
  {
    name: 'Hanabi',
    minPlayers: 2,
    maxPlayers: 5,
    difficulty: 1.7,
  },
  { name: 'Mage Knight: Ultimate Edition — with every expansion in the box' },
  {
    name: 'Patchwork',
    minPlayers: 2,
    maxPlayers: 2,
    difficulty: 1.6,
  },
]

refuseOptions('seed-local-db', process.argv.slice(2))

resetLocalDb(SAMPLE_GAMES)
console.log(`Replaced the local Library with ${SAMPLE_GAMES.length} sample Games`)

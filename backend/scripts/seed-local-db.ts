// Replaces everything in the LOCAL D1 database with a sample Library, for trying the
// app out by hand:
//   pnpm db:seed:local
// This wipes local data first. See lib/local-db.ts for why it can't touch the remote
// database.
import process from 'node:process'
import { refuseOptions, resetLocalDb } from './lib/local-db.ts'

// Picked to exercise the dashboard list: mixed case, punctuation, a leading digit, a
// name long enough to truncate, several Games sharing a first letter, and Games with
// and without a Difficulty (approximate BoardGameGeek weights).
const SAMPLE_GAMES = [
  { name: 'Spirit Island', difficulty: 4.07 },
  { name: 'Cascadia', difficulty: 1.85 },
  { name: 'Too Many Bones', difficulty: 3.87 },
  { name: 'Under Falling Skies', difficulty: 2.08 },
  { name: 'Dungeon Pages: Underboss' },
  { name: 'Everdell', difficulty: 2.82 },
  { name: 'Gloomhaven: Jaws of the Lion', difficulty: 3.6 },
  { name: 'Brass: Birmingham', difficulty: 3.87 },
  { name: 'Arkham Horror: The Card Game', difficulty: 3.47 },
  { name: 'Sprawlopolis', difficulty: 1.59 },
  { name: 'sky team', difficulty: 2.0 },
  { name: 'Ark Nova', difficulty: 3.77 },
  { name: '7 Wonders Duel', difficulty: 2.22 },
  { name: 'Hanabi', difficulty: 1.7 },
  { name: 'Mage Knight: Ultimate Edition — with every expansion in the box' },
  { name: 'Patchwork', difficulty: 1.6 },
]

refuseOptions('seed-local-db', process.argv.slice(2))

resetLocalDb(SAMPLE_GAMES)
console.log(`Replaced the local Library with ${SAMPLE_GAMES.length} sample Games`)

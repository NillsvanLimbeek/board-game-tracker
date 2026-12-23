// Empties every table in the LOCAL D1 database, then adds a Game for each name
// passed on the command line:
//   node scripts/reset-local-db.ts "Spirit Island" "Cascadia"
// The e2e tests run this before each test, on their own database. See lib/local-db.ts for why it can't
// touch the remote database.
import process from 'node:process'
import { refuseOptions, resetLocalDb } from './lib/local-db.ts'

const names = process.argv.slice(2)
refuseOptions('reset-local-db', names)

const tables = resetLocalDb(names.map(name => ({ name })))
console.log(`Reset local D1 (${tables.join(', ')}) and added ${names.length} Game(s)`)

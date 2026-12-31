import { barrelOnly } from './barrel-only'
import { testRule } from './test-utils/test-rule'

testRule('barrel-only', barrelOnly, {
  ts: {
    allowed: [
      `export * from './games'`,
      `export * from './games'\nexport * from './sections'`,
    ],
    reported: [
      `export { useGames } from './games'`,
      `import { useGames } from './games'`,
      `export * from './games'\nexport const MAX_GAMES = 100`,
    ],
  },
})

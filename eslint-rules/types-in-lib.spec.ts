import { testRule } from './test-utils/test-rule'
import { typesInLib } from './types-in-lib'

testRule('types-in-lib', typesInLib, {
  ts: {
    allowed: [
      'type Game = v.InferOutput<typeof GameSchema>',
      'export type Game = v.InferOutput<typeof GameSchema>',
      'interface Props { game: Game }',
      'export interface Props { game: Game }',
      'type Emits = { save: [game: Game] }',
      'export type Emits = { save: [game: Game] }',
      `import type { Game } from '@/lib/types/game'`,
      `function sortGames() { type Direction = 'asc' | 'desc' }`,
      'type GameList = v.InferOutput<typeof GameSchema>[]',
      'export type GameList = v.InferOutput<typeof GameSchema>[]',
    ],
    reported: [
      'interface GameFilter { difficulty: Difficulty }',
      'export interface GameFilter { difficulty: Difficulty }',
      `type Direction = 'asc' | 'desc'`,
      `export type Direction = 'asc' | 'desc'`,
      'export type GameList = Array<Game>',
      'type GameList = Game[]',
      'export type GameList = Game[]',
    ],
  },
  vue: {
    allowed: [
      `<script setup lang="ts">\ninterface Props { game: Game }\ninterface Emits { save: [game: Game] }\n</script>`,
    ],
    reported: [
      '<script setup lang="ts">interface GameFilter { difficulty: Difficulty }</script>',
      `<script setup lang="ts">type Direction = 'asc' | 'desc'</script>`,
    ],
  },
})

import { noInterfaceComments } from './no-interface-comments'
import { testRule } from './test-utils/test-rule'

testRule('no-interface-comments', noInterfaceComments, {
  ts: {
    allowed: [
      'interface Game { id: number, name: string }',
      `/** Matches the columns in schema.ts. */\ninterface Game { id: number }`,
      `// The chips move along until they stick.\nscrollToEnd()`,
    ],
    reported: [
      `interface Game {\n  /** The name of the Game. */\n  name: string\n}`,
      `interface Game {\n  name: string // shown in the Library\n}`,
      `export interface Game {\n  players: {\n    // at least one\n    min: number\n  }\n}`,
    ],
  },
  vue: {
    allowed: [
      `<script setup lang="ts">\ninterface Props { game: Game }\n</script>`,
    ],
    reported: [
      `<script setup lang="ts">\ninterface Props {\n  /** The Game to show. */\n  game: Game\n}\n</script>`,
    ],
  },
})

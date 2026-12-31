import { globalComponents } from './global-components'
import { testRule } from './test-utils/test-rule'

testRule('global-components', globalComponents, {
  ts: {
    allowed: [
      `import DashboardPage from '@/pages/index.vue'`,
      `import { sortGames } from '@/components/game-row/sort-games'`,
    ],
    reported: [
      `import GameRow from '@/components/game-row/GameRow.vue'`,
    ],
  },
  vue: {
    allowed: [
      `<script setup lang="ts">import { useGames } from '@/api/games'</script><template><GameRow /></template>`,
    ],
    reported: [
      `<script setup lang="ts">import GameRow from '@/components/game-row/GameRow.vue'</script><template><GameRow /></template>`,
      `<script setup lang="ts">import GameRow from '../components/game-row/GameRow.vue'</script><template><GameRow /></template>`,
    ],
  },
})

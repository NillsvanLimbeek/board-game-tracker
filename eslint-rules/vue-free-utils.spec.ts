import { testRule } from './test-utils/test-rule'
import { vueFreeUtils } from './vue-free-utils'

testRule('vue-free-utils', vueFreeUtils, {
  ts: {
    allowed: [
      `import type { Ref } from 'vue'`,
      `import Fuse from 'fuse.js'`,
      `import { sortGames } from '@/lib/utils/games'`,
      'userName(game)',
      'toValue(games)',
    ],
    reported: [
      `import { computed } from 'vue'`,
      `import { useRouter } from 'vue-router'`,
      `import { defineStore } from 'pinia'`,
      `import { useQuery } from '@tanstack/vue-query'`,
      `import { useSortable } from '@vueuse/integrations/useSortable'`,
      'const games = useGames()',
    ],
  },
})

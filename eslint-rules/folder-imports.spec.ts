import { folderImports } from './folder-imports'
import { testRule } from './test-utils/test-rule'

testRule('folder-imports', folderImports, {
  ts: {
    allowed: [
      `import { useGames } from '@/api/games'`,
      `import { matchesSearch } from '@/lib/utils/search'`,
      `import { MAX_QUERY_RETRIES } from '@/lib/constants/query'`,
      `import { useGames } from './games'`,
      `import { useGames } from '../games'`,
      `import { countLabel } from './counts'`,
    ],
    reported: [
      `import { useGames } from '@/api/games/games'`,
      `import { useScrollRestoration } from '@/composables/use-scroll-restoration/use-scroll-restoration'`,
      `import { matchesSearch } from '@/lib/utils/search/search'`,
      `import { useGames } from '../games/games'`,
      `import { renderMarkdown } from './markdown/markdown'`,
      `import { matchesSearch } from '../lib/utils/search/search'`,
    ],
  },
  vue: {
    allowed: [
      `<script setup lang="ts">import { useGames } from '@/api/games'</script>`,
    ],
    reported: [
      `<script setup lang="ts">import { useGames } from '@/api/games/games'</script>`,
    ],
  },
})

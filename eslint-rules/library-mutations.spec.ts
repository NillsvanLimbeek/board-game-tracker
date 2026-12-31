import { libraryMutations } from './library-mutations'
import { testRule } from './test-utils/test-rule'

testRule('library-mutations', libraryMutations, {
  ts: {
    allowed: [
      `import { useQuery, useQueryClient } from '@tanstack/vue-query'`,
      `import { useLibraryMutation } from '@/api/use-library-mutation'`,
    ],
    reported: [
      `import { useMutation } from '@tanstack/vue-query'`,
      `import { useMutation as useVueMutation, useQueryClient } from '@tanstack/vue-query'`,
    ],
  },
  vue: {
    allowed: [
      `<script setup lang="ts">import { useQuery } from '@tanstack/vue-query'</script>`,
    ],
    reported: [
      `<script setup lang="ts">import { useMutation } from '@tanstack/vue-query'</script>`,
    ],
  },
})

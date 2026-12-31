import { apiClientOnly } from './api-client-only'
import { testRule } from './test-utils/test-rule'

testRule('api-client-only', apiClientOnly, {
  ts: {
    allowed: [
      `import { get } from '@/api/client'`,
      `get('/api/games')`,
      'queryClient.fetchQuery(gamesQuery)',
      `const { refetch } = useGames()\nrefetch()`,
      `repository.fetch('/api/games')`,
      'window.scrollTo(0, 0)',
    ],
    reported: [
      `import { ofetch } from 'ofetch'`,
      `fetch('/api/games')`,
      `$fetch('/api/games')`,
      `window.fetch('/api/games')`,
      `globalThis.fetch('/api/games')`,
    ],
  },
  vue: {
    allowed: [
      `<script setup lang="ts">import { get } from '@/api/client'</script>`,
      '<template><button @click="refetch()">Try again</button></template>',
    ],
    reported: [
      `<script setup lang="ts">import { ofetch } from 'ofetch'</script>`,
      `<template><button @click="fetch('/api/games')">Try again</button></template>`,
      `<template><button @click="window.fetch('/api/games')">Try again</button></template>`,
    ],
  },
})

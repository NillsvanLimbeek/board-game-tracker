import { testRule } from './test-utils/test-rule'
import { tolerantDeletes } from './tolerant-deletes'

testRule('tolerant-deletes', tolerantDeletes, {
  ts: {
    allowed: [
      `useLibraryMutation({ mutationFn: id => ignoreNotFound(del(\`/api/games/\${id}\`)) })`,
      `patch('/api/games/1', { name: 'Azul' })`,
    ],
    reported: [
      `useLibraryMutation({ mutationFn: id => del(\`/api/games/\${id}\`) })`,
      `await retry(del('/api/games/1'))`,
    ],
  },
  vue: {
    allowed: [
      `<script setup lang="ts">ignoreNotFound(del('/api/games/1'))</script>`,
      `<template><button @click="ignoreNotFound(del('/api/games/1'))">Delete</button></template>`,
    ],
    reported: [
      `<script setup lang="ts">del('/api/games/1')</script>`,
      `<template><button @click="del('/api/games/1')">Delete</button></template>`,
    ],
  },
})

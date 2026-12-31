import { lucideIcons } from './lucide-icons'
import { testRule } from './test-utils/test-rule'

testRule('lucide-icons', lucideIcons, {
  vue: {
    allowed: [
      `<script setup lang="ts">const icon = 'i-lucide-plus'</script>`,
      `<script setup lang="ts">const label = \`Remove \${game.name}\`</script>`,
      '<template><UIcon name="i-lucide-plus" /></template>',
      `<template><UIcon :name="isOpen ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'" /></template>`,
      `<template><UIcon :name="\`i-lucide-plus\`" /></template>`,
      `<template><UIcon v-if="icon === 'i-lucide-plus'" :name="icon" /></template>`,
      `<template><p :title="'Remove ' + game.name">Wi-fi</p></template>`,
    ],
    reported: [
      `<script setup lang="ts">const icon = 'i-heroicons-plus'</script>`,
      `<script setup lang="ts">const icon = \`i-lucide-\${name}\`</script>`,
      `<script setup lang="ts">const icon = 'i-lucide-' + name</script>`,
      '<template><UIcon name="i-heroicons-plus" /></template>',
      `<template><UButton :icon="isOpen ? 'i-heroicons-minus' : 'i-lucide-plus'" /></template>`,
      `<template><UIcon :name="\`i-lucide-\${name}\`" /></template>`,
      `<template><UIcon :name="'i-lucide-' + name" /></template>`,
    ],
  },
})

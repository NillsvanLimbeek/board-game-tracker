<script setup lang="ts">
import type { Expansion } from 'contracts'

interface Props {
  expansion: Expansion
}

defineProps<Props>()
</script>

<template>
  <BaseHighlight class="border-expansion shadow-expansion/40">
    <span class="min-w-0 truncate px-2 py-1 text-lg font-semibold">{{ expansion.name }}</span>
  </BaseHighlight>
</template>

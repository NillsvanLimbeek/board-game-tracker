<script setup lang="ts">
import { EXPANSION_LOOK_CLASSES } from '@/lib/constants/expansions'

interface Props {
  label: string
  kind: 'status' | 'tag' | 'expansion' | 'expansion-solid'
}

defineProps<Props>()
</script>

<template>
  <span
    data-testid="pill"
    class="label max-w-full rounded-md px-2 py-1 wrap-break-word"
    :class="{
      'bg-game text-bg': kind === 'status',
      'bg-text/15 text-text': kind === 'tag',
      [EXPANSION_LOOK_CLASSES]: kind === 'expansion',
      'bg-expansion text-text': kind === 'expansion-solid',
    }"
  >{{ label }}</span>
</template>

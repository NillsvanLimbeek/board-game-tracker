<script setup lang="ts">
import type { Section } from 'contracts'
import { hasText } from '@/lib/utils/sections'

interface Props {
  section: Section
  current: boolean
}

defineProps<Props>()
</script>

<template>
  <BaseChip
    :aria-current="current
      ? 'true'
      : undefined"
    :class="{
      'bg-game text-bg hover:bg-game': current && hasText(section),
      'bg-card text-text hover:bg-raised': !current && hasText(section),
      'bg-transparent ring-2 ring-inset hover:bg-card': !hasText(section),
      'text-game ring-game': current && !hasText(section),
      'text-muted/60 ring-raised': !current && !hasText(section),
    }"
  >
    {{ section.heading }}
  </BaseChip>
</template>

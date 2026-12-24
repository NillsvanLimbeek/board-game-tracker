<script setup lang="ts">
import type { TagInUse } from '@/lib/types/tags'

interface Props {
  tags: TagInUse[]
  activeTagId?: number
}

defineProps<Props>()

const emit = defineEmits<{
  select: [tagId: number | undefined]
}>()
</script>

<template>
  <BaseChipRow
    role="group"
    aria-label="Filter by Tag"
    class="-mx-5 mb-3"
  >
    <TagChip
      label="All"
      :active="activeTagId === undefined"
      @select="emit('select', undefined)"
    />
    <TagChip
      v-for="tag in tags"
      :key="tag.id"
      :label="tag.name"
      :game-count="tag.gameCount"
      :active="tag.id === activeTagId"
      @select="emit('select', tag.id)"
    />
  </BaseChipRow>
</template>

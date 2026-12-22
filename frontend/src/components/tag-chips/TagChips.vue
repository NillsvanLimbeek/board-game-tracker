<!-- The row of chips that filters the Library by one Tag at a time. Scrolls sideways, up to the column's edges. -->
<script setup lang="ts">
import type { TagInUse } from '@/lib/types/tags'

interface Props {
  tags: TagInUse[]
  /** The Tag filtered by; undefined makes "All" the active chip. */
  activeTagId?: number
}

defineProps<Props>()

const emit = defineEmits<{
  /** A chip was tapped: the id of its Tag, or undefined for "All". */
  select: [tagId: number | undefined]
}>()
</script>

<template>
  <!-- The vertical padding keeps focus rings from being clipped. -->
  <div
    role="group"
    aria-label="Filter by Tag"
    class="scrollbar-none -mx-5 mb-3 flex scroll-px-5 gap-2 overflow-x-auto px-5 py-1"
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
  </div>
</template>

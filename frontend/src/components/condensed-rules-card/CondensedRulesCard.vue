<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { visibleSectionsLabel } from '@/lib/utils/sections'
import { gameAccentStyle } from '@/lib/utils/tile-color'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const started = computed(() => props.game.sections.length > 0)
</script>

<template>
  <RouterLink
    :to="`/games/${game.id}/condensed-rules`"
    :style="gameAccentStyle(game.id)"
    class="flex items-center gap-4 rounded-3xl border-2 border-game p-5"
    :class="{ 'bg-game text-bg shadow-[0_0_40px_-4px] shadow-game/40': started }"
  >
    <UIcon
      name="i-lucide-book-open"
      class="size-8 shrink-0"
      :class="{ 'text-game': !started }"
    />
    <span class="min-w-0 flex-1">
      <span class="block font-display text-2xl leading-tight">{{ started ? 'Condensed rules' : 'No condensed rules yet' }}</span>
      <span
        class="block text-base"
        :class="{ 'text-muted': !started }"
      >{{ started ? visibleSectionsLabel(game) : 'Start with Setup and Scoring, the bits you look up most' }}</span>
    </span>
    <UIcon
      v-if="started"
      name="i-lucide-chevron-right"
      class="size-6 shrink-0"
    />
  </RouterLink>
</template>

<script setup lang="ts">
import type { Game } from 'contracts'
import { visibleSectionsLabel } from '@/lib/utils/sections'
import { gameAccentStyle } from '@/lib/utils/tile-color'

interface Props {
  game: Game
}

defineProps<Props>()
</script>

<template>
  <BaseRulesCard
    v-if="game.sections.length > 0"
    :to="`/games/${game.id}/condensed-rules`"
    chevron
    icon="i-lucide-book-open"
    title="Condensed rules"
    :description="visibleSectionsLabel(game)"
    :style="gameAccentStyle(game.id)"
    class="border-game bg-game text-bg shadow-[0_0_40px_-4px] shadow-game/40"
  />
  <BaseRulesCard
    v-else
    :to="`/games/${game.id}/condensed-rules`"
    icon="i-lucide-book-open"
    icon-class="text-game"
    title="No condensed rules yet"
    description="Start with Setup and Scoring, the bits you look up most"
    description-class="text-muted"
    :style="gameAccentStyle(game.id)"
    class="border-game"
  />
</template>

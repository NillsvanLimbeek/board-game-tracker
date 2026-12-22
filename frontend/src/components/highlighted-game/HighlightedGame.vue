<!-- A copy of a Game's row that stands out in its tile colour, above its quick actions. -->
<script setup lang="ts">
import type { Game } from 'shared'
import { tileHighlightClass } from '@/lib/utils/tile-color'

interface Props {
  game: Game
}

defineProps<Props>()
</script>

<template>
  <div
    data-testid="highlighted-game"
    class="flex items-center gap-4 rounded-2xl border-2 bg-card p-3 shadow-[0_0_40px_-4px]"
    :class="tileHighlightClass(game.name)"
  >
    <GameTile :name="game.name" />
    <span class="min-w-0 truncate text-lg font-semibold">{{ game.name }}</span>
  </div>
</template>

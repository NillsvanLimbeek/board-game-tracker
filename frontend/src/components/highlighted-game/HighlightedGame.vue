<script setup lang="ts">
import type { Game } from 'contracts'
import { tileHighlightClass } from '@/lib/utils/tile-color'

interface Props {
  game: Game
}

defineProps<Props>()
</script>

<template>
  <BaseHighlight
    data-testid="highlighted-game"
    :class="tileHighlightClass(game.id)"
  >
    <GameTile :game="game" />
    <span class="min-w-0 truncate text-lg font-semibold">{{ game.name }}</span>
  </BaseHighlight>
</template>

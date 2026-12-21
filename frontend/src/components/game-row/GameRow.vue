<script setup lang="ts">
import type { Game } from 'shared'
import { tileColorClass } from '@/lib/tile-color'

defineProps<{
  game: Game
}>()
</script>

<template>
  <li data-testid="game-row" class="flex items-center gap-4 rounded-2xl bg-card p-3">
    <span
      data-testid="game-tile"
      aria-hidden="true"
      class="grid size-16 shrink-0 place-items-center rounded-xl font-display text-3xl text-bg"
      :class="tileColorClass(game.name)"
    >
      {{ game.name.charAt(0).toUpperCase() }}
    </span>
    <span data-testid="game-name" class="min-w-0 truncate text-lg font-semibold">{{ game.name }}</span>
  </li>
</template>

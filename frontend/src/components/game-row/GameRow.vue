<script setup lang="ts">
import type { Game } from 'shared'

defineProps<{
  game: Game
}>()
</script>

<template>
  <li
    data-testid="game-row"
    class="flex items-center gap-4 rounded-2xl bg-card p-3"
  >
    <GameTile :name="game.name" />
    <span
      data-testid="game-name"
      class="min-w-0 truncate text-lg font-semibold"
    >{{ game.name }}</span>
  </li>
</template>

<script setup lang="ts">
import type { Game } from 'contracts'

interface Props {
  game: Game
}

defineProps<Props>()

const emit = defineEmits<{
  quickActions: []
}>()
</script>

<template>
  <li
    data-testid="game-row"
    class="flex items-center rounded-2xl bg-card pr-3"
  >
    <RouterLink
      :to="`/games/${game.id}`"
      class="flex min-w-0 flex-1 items-center gap-4 rounded-2xl p-3 pr-4"
    >
      <GameTile :game="game" />
      <span
        data-testid="game-name"
        class="min-w-0 flex-1 truncate text-lg font-semibold"
      ><slot>{{ game.name }}</slot></span>
    </RouterLink>
    <BaseQuickActionsButton
      :name="game.name"
      @click="emit('quickActions')"
    />
  </li>
</template>

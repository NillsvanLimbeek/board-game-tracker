<script setup lang="ts">
import type { Game } from 'shared'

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
    class="flex items-center gap-4 rounded-2xl bg-card p-3"
  >
    <GameTile :name="game.name" />
    <span
      data-testid="game-name"
      class="min-w-0 flex-1 truncate text-lg font-semibold"
    >{{ game.name }}</span>
    <UButton
      :aria-label="`Quick actions for ${game.name}`"
      aria-haspopup="dialog"
      color="neutral"
      variant="ghost"
      class="size-11 shrink-0 justify-center rounded-xl text-muted hover:bg-raised"
      @click="emit('quickActions')"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        class="size-6"
        fill="currentColor"
      >
        <circle
          cx="5"
          cy="12"
          r="2"
        />
        <circle
          cx="12"
          cy="12"
          r="2"
        />
        <circle
          cx="19"
          cy="12"
          r="2"
        />
      </svg>
    </UButton>
  </li>
</template>

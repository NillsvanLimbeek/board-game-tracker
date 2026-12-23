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
    class="flex items-center rounded-2xl bg-card pr-3"
  >
    <!-- Padded itself, so all of the row up to the "⋯" button opens the Game. -->
    <RouterLink
      :to="`/games/${game.id}`"
      class="flex min-w-0 flex-1 items-center gap-4 rounded-2xl p-3 pr-4"
    >
      <GameTile :game="game" />
      <span
        data-testid="game-name"
        class="min-w-0 flex-1 truncate text-lg font-semibold"
      >{{ game.name }}</span>
    </RouterLink>
    <UButton
      :aria-label="`Quick actions for ${game.name}`"
      aria-haspopup="dialog"
      icon="i-lucide-ellipsis"
      color="neutral"
      variant="ghost"
      class="size-11 shrink-0 justify-center rounded-xl text-muted hover:bg-raised"
      :ui="{ leadingIcon: 'size-6' }"
      @click="emit('quickActions')"
    />
  </li>
</template>

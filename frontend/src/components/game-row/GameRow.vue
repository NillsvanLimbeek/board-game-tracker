<script setup lang="ts">
import type { Game } from 'contracts'
import { gamePath } from '@/lib/utils/page-paths'

interface Props {
  game: Game
}

defineProps<Props>()

const emit = defineEmits<{
  quickActions: []
}>()

defineSlots<{
  default?: () => unknown
  subtitle?: () => unknown
}>()
</script>

<template>
  <li
    data-testid="game-row"
    class="flex items-center rounded-2xl bg-card pr-3"
  >
    <RouterLink
      :to="gamePath(game.id)"
      class="flex min-w-0 flex-1 items-center gap-4 rounded-2xl p-3 pr-4"
    >
      <GameTile :game="game" />
      <span class="min-w-0 flex-1">
        <span
          data-testid="game-name"
          class="block truncate text-lg font-semibold"
        ><slot>{{ game.name }}</slot></span>
        <span
          v-if="$slots.subtitle"
          data-testid="game-subtitle"
          class="block truncate text-sm text-muted"
        ><slot name="subtitle" /></span>
      </span>
    </RouterLink>
    <BaseQuickActionsButton
      :name="game.name"
      @click="emit('quickActions')"
    />
  </li>
</template>

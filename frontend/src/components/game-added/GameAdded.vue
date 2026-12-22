<script setup lang="ts">
import type { Game } from 'shared'

interface Props {
  game: Game
  /** The number of Games in the Library, now including this one; undefined if unknown. */
  gameCount?: number
}

defineProps<Props>()

const emit = defineEmits<{
  back: []
}>()
</script>

<template>
  <div
    data-testid="game-added"
    class="flex min-h-full flex-col"
  >
    <div class="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
      <GameTile
        :name="game.name"
        size="hero"
        class="-rotate-3 shadow-[0_0_60px_-10px] shadow-yours/30"
      />
      <h1 class="display mt-12 wrap-break-word">
        {{ game.name }} is in your <span class="capitalize">library</span>!
      </h1>
      <p
        v-if="gameCount !== undefined"
        class="mt-3 text-muted"
      >
        Game {{ gameCount }}
      </p>
    </div>

    <ActionFooter @click="emit('back')">
      Back to the <span class="capitalize">library</span>
    </ActionFooter>
  </div>
</template>

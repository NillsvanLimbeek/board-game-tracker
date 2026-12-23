<script setup lang="ts">
import type { Game } from 'contracts'
import { initialOf } from '@/lib/utils/names'
import { tileColorClass } from '@/lib/utils/tile-color'

interface Props {
  game: Game
  size?: 'row' | 'hero'
}

withDefaults(defineProps<Props>(), {
  size: 'row',
})
</script>

<template>
  <span
    data-testid="game-tile"
    aria-hidden="true"
    class="grid shrink-0 place-items-center font-display text-bg"
    :class="[
      tileColorClass(game.id),
      {
        'size-44 rounded-4xl text-8xl': size === 'hero',
        'size-16 rounded-xl text-3xl': size === 'row',
      },
    ]"
  >
    {{ initialOf(game.name) }}
  </span>
</template>

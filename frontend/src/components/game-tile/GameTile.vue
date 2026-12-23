<script setup lang="ts">
import type { Game } from 'shared'
import { initialOf } from '@/lib/utils/names'
import { tileColorClass } from '@/lib/utils/tile-color'

interface Props {
  /** The tile shows the first letter of its name, in the colour derived from its id. */
  game: Game
  /** `row` in the Library list; `hero` as the centrepiece of a screen. */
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

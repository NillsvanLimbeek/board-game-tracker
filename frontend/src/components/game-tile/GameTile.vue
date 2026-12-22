<script setup lang="ts">
import { tileColorClass } from '@/lib/utils/tile-color'

interface Props {
  /** The Game's name: the tile shows its first letter, in the colour hashed from it. */
  name: string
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
      tileColorClass(name),
      {
        'size-44 rounded-4xl text-8xl': size === 'hero',
        'size-16 rounded-xl text-3xl': size === 'row',
      },
    ]"
  >
    {{ name.charAt(0).toUpperCase() }}
  </span>
</template>

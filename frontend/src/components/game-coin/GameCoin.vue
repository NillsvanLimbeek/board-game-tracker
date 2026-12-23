<!--
  A large coin with a Game's initial, running off the right edge of the positioned
  element it's in. Its size follows that element's (cqh and cqw), within limits that
  keep the initial in the right-hand quarter. `--coin-top` moves its centre up or down.
-->
<script setup lang="ts">
import type { Game } from 'shared'
import { initialOf } from '@/lib/utils/names'

interface Props {
  game: Game
}

defineProps<Props>()
</script>

<template>
  <div
    data-testid="game-coin"
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 [container-type:size]"
  >
    <div class="absolute top-(--coin-top,50%) left-[88%] size-(--coin-size) -translate-1/2 rounded-full border-4 border-game [--coin-size:min(75cqh,54cqw)]">
      <span class="absolute inset-[7%] grid place-items-center rounded-full bg-game font-display text-[length:calc(var(--coin-size)*0.45)] leading-none text-bg">
        {{ initialOf(game.name) }}
      </span>
    </div>
  </div>
</template>

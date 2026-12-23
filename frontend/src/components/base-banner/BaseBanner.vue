<script setup lang="ts">
import type { Game } from 'contracts'
import { gameAccentStyle } from '@/lib/utils/tile-color'

// ADR 0011
interface Props {
  game: Game
  heading: 'h1' | 'h2'
}

defineProps<Props>()

defineSlots<{
  pills?: () => unknown
  subtitle?: () => unknown
  controls?: () => unknown
}>()
</script>

<template>
  <div
    class="relative isolate overflow-hidden bg-[color-mix(in_srgb,var(--color-game)_12%,var(--color-bg))]"
    :style="gameAccentStyle(game.id)"
  >
    <GameCoin
      :game="game"
      class="-z-10"
    />
    <div class="max-w-3/5">
      <div
        v-if="$slots.pills"
        class="mb-2 flex flex-wrap gap-2"
      >
        <slot name="pills" />
      </div>
      <component
        :is="heading"
        class="font-display wrap-break-word"
      >
        {{ game.name }}
      </component>
      <p
        v-if="$slots.subtitle"
        data-testid="banner-subtitle"
        class="mt-2 text-base text-[color-mix(in_srgb,var(--color-game)_25%,var(--color-text))]"
      >
        <slot name="subtitle" />
      </p>
    </div>
    <slot name="controls" />
  </div>
</template>

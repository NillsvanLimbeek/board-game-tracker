<!--
  The look shared by every banner about one Game: a background tinted in its tile colour,
  its coin and its name. Build each banner on top of this, adding the frame, padding and
  the name's text size through `class`; `--color-game` is the Game's colour in there too.
-->
<script setup lang="ts">
import type { Game } from 'shared'
import { gameAccentStyle } from '@/lib/utils/tile-color'

interface Props {
  game: Game
  /** The heading the name is: `h1` when the page is about this Game. */
  heading: 'h1' | 'h2'
}

defineProps<Props>()

defineSlots<{
  /** Pills above the name. */
  pills?: () => unknown
  /** One line of text under the name. */
  subtitle?: () => unknown
  /** Buttons, under the text unless positioned elsewhere in the banner. */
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
    <!-- Narrow enough to stay clear of the coin, whatever its size. -->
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

<!-- The dashboard's shortcut to the last-opened Game. -->
<script setup lang="ts">
import type { Game } from 'shared'

interface Props {
  game: Game
}

defineProps<Props>()
</script>

<template>
  <BaseBanner
    data-testid="hero-card"
    :game="game"
    heading="h2"
    class="rounded-3xl border-2 border-game p-5 text-3xl shadow-[0_0_40px_-4px] shadow-game/40 [--coin-top:20%]"
  >
    <template #pills>
      <BannerPill
        label="Last opened"
        kind="status"
      />
    </template>

    <template #controls>
      <UButton
        :to="`/games/${game.id}`"
        label="Open game"
        size="lg"
        color="neutral"
        class="mt-5 rounded-2xl bg-game px-5 py-3 text-base font-semibold text-bg hover:bg-game/85"
      />
    </template>
  </BaseBanner>
</template>

<script setup lang="ts">
import type { Game } from 'contracts'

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
      <BaseCompactButton
        :to="`/games/${game.id}`"
        label="Open game"
        color="game"
        class="mt-5"
      />
    </template>
  </BaseBanner>
</template>

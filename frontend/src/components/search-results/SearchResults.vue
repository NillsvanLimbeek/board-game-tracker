<script setup lang="ts">
import type { Game } from 'contracts'
import type { GameSearchResult } from '@/lib/types/search'

interface Props {
  results: GameSearchResult[]
}

defineProps<Props>()

const emit = defineEmits<{
  quickActions: [game: Game]
}>()
</script>

<template>
  <section>
    <h2
      data-testid="results-heading"
      class="label mt-3 mb-3 text-muted"
    >
      Games · {{ results.length }}
    </h2>
    <ul class="flex flex-col gap-3">
      <GameRow
        v-for="{ game, nameMatches, viaExpansion } in results"
        :key="game.id"
        :game="game"
        @quick-actions="emit('quickActions', game)"
      >
        <MatchedText
          :text="game.name"
          :matches="nameMatches"
        />
        <template
          v-if="viaExpansion"
          #subtitle
        >
          via
          <MatchedText
            :text="viaExpansion.name"
            :matches="viaExpansion.matches"
          />
        </template>
      </GameRow>
    </ul>
  </section>
</template>

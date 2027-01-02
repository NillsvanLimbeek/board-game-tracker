<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { applyingHouseRuleCountLabel } from '@/lib/utils/house-rules'
import { condensedRulesPath } from '@/lib/utils/page-paths'
import { visibleSectionsLabel } from '@/lib/utils/sections'
import { gameAccentStyle } from '@/lib/utils/tile-color'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const description = computed(() => {
  const houseRulesLabel = applyingHouseRuleCountLabel(props.game)
  if (houseRulesLabel)
    return `${visibleSectionsLabel(props.game)} · ${houseRulesLabel} inside`

  return visibleSectionsLabel(props.game)
})
</script>

<template>
  <BaseRulesCard
    v-if="game.sections.length > 0"
    :to="condensedRulesPath(game.id)"
    chevron
    icon="i-lucide-book-open"
    title="Condensed rules"
    :description="description"
    :style="gameAccentStyle(game.id)"
    class="border-game bg-game text-bg shadow-[0_0_40px_-4px] shadow-game/40"
  />
  <BaseRulesCard
    v-else
    :to="condensedRulesPath(game.id)"
    icon="i-lucide-book-open"
    icon-class="text-game"
    title="No condensed rules yet"
    description="Start with Setup and Scoring, the bits you look up most"
    description-class="text-muted"
    :style="gameAccentStyle(game.id)"
    class="border-game"
  />
</template>

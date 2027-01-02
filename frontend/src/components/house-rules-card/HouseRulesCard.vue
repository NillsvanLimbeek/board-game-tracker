<script setup lang="ts">
import type { Game } from 'contracts'
import { applyingNowLabel } from '@/lib/utils/house-rules'
import { houseRulesPath } from '@/lib/utils/page-paths'

interface Props {
  game: Game
}

defineProps<Props>()
</script>

<template>
  <BaseRulesCard
    v-if="game.houseRules.length > 0"
    :to="houseRulesPath(game.id)"
    chevron
    icon="i-lucide-house"
    icon-class="text-yours"
    title="House rules"
    :description="applyingNowLabel(game)"
    description-class="text-house"
    class="border-transparent bg-house-card"
  />
  <BaseRulesCard
    v-else
    :to="houseRulesPath(game.id)"
    icon="i-lucide-plus"
    icon-class="text-yours"
    title="House rules"
    description="None yet · Add one"
    description-class="text-muted"
    class="border-yours/30"
  />
</template>

<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { applyingHouseRulesOfSection } from '@/lib/utils/house-rules'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const houseRules = computed(() => applyingHouseRulesOfSection(props.game, null))
</script>

<template>
  <HouseRuleNote
    v-if="houseRules.length > 0"
    kind="block"
    :game="game"
    :house-rules="houseRules"
  />
</template>

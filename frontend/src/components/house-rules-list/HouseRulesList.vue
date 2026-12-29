<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { houseRuleGroups } from '@/lib/utils/house-rules'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const groups = computed(() => houseRuleGroups(props.game))
</script>

<template>
  <div class="flex flex-col gap-6">
    <HouseRulesGroup
      v-for="group in groups"
      :key="group.sectionId ?? 'whole-game'"
      :group="group"
      :game-id="game.id"
    />
  </div>
</template>

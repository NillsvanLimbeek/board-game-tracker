<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { applyingNowLabel, houseRuleCountLabel } from '@/lib/utils/house-rules'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const emit = defineEmits<{
  back: []
}>()

const subtitle = computed(() => {
  if (props.game.houseRules.length === 0)
    return 'No rules yet'

  return `${houseRuleCountLabel(props.game)} · ${applyingNowLabel(props.game).toLowerCase()}`
})
</script>

<template>
  <BaseRulesHeader
    :overline="game.name"
    title="House rules"
    :subtitle="subtitle"
    @back="emit('back')"
  >
    <template #icon>
      <UIcon
        name="i-lucide-house"
        class="size-7 shrink-0 text-yours"
      />
    </template>
    <template
      v-if="game.houseRules.length > 0"
      #actions
    >
      <BaseCompactButton
        :to="`/games/${game.id}/house-rules/new`"
        label="Add rule"
        icon="i-lucide-plus"
        color="yours"
        class="ml-auto"
      />
    </template>
  </BaseRulesHeader>
</template>

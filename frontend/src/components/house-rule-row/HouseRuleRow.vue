<script setup lang="ts">
import type { Game, HouseRule } from 'contracts'
import { computed, useId } from 'vue'
import { useSwitchHouseRuleMutation } from '@/api/house-rules'
import { useSwitchState } from '@/composables/use-switch-state'
import { expansionOf } from '@/lib/utils/expansions'
import { expansionsHiding } from '@/lib/utils/house-rules'
import { houseRulePath } from '@/lib/utils/page-paths'

interface Props {
  houseRule: HouseRule
  game: Game
}

const props = defineProps<Props>()

const switchHouseRule = useSwitchHouseRuleMutation()
const active = useSwitchState(switchHouseRule, () => props.houseRule.active)

const hiddenBy = computed(() => expansionsHiding(props.game, props.houseRule))

const switchKind = computed(() => {
  if (hiddenBy.value.length > 0)
    return 'yours-outlined'

  return 'yours'
})

const textId = useId()

function switchTo(active: boolean): void {
  switchHouseRule.mutate({ gameId: props.game.id, id: props.houseRule.id, active })
}
</script>

<template>
  <li class="flex items-start gap-3">
    <HouseRuleCard
      :house-rule="houseRule"
      :edit-path="houseRulePath(game.id, houseRule.id)"
      :text-id="textId"
      :off="!active"
      :expansion="expansionOf(game, houseRule)"
      :hidden-by="hiddenBy"
      class="min-w-0 flex-1"
    />
    <BaseSwitch
      :kind="switchKind"
      :model-value="active"
      :aria-labelledby="textId"
      class="mt-4"
      @update:model-value="switchTo"
    />
  </li>
</template>

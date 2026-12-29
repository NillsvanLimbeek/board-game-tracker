<script setup lang="ts">
import type { HouseRule } from 'contracts'
import { computed, useId } from 'vue'
import { useSwitchHouseRuleMutation } from '@/api/house-rules'

interface Props {
  houseRule: HouseRule
  gameId: number
}

const props = defineProps<Props>()

const { mutate: switchHouseRule, variables, isPending, isError } = useSwitchHouseRuleMutation()

// Shows the tapped state while it's being saved, and falls back to the saved one if that fails.
const active = computed(() => {
  if (isPending.value)
    return variables.value?.active

  return props.houseRule.active
})

const textId = useId()

function switchTo(active: boolean): void {
  switchHouseRule({ gameId: props.gameId, id: props.houseRule.id, active })
}
</script>

<template>
  <li>
    <div class="flex items-start gap-3">
      <HouseRuleCard
        :house-rule="houseRule"
        :edit-path="`/games/${gameId}/house-rules/${houseRule.id}`"
        :text-id="textId"
        :off="!active"
        class="min-w-0 flex-1"
      />
      <BaseSwitch
        kind="yours"
        :model-value="active"
        :aria-labelledby="textId"
        class="mt-4"
        @update:model-value="switchTo"
      />
    </div>
    <p
      v-if="isError"
      role="alert"
      class="pt-2 text-sm text-stamp"
    >
      Couldn't save the switch. Try again.
    </p>
  </li>
</template>

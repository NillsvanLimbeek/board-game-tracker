<script setup lang="ts">
import type { Game, HouseRule } from 'contracts'
import { computed, useId } from 'vue'
import { useSwitchHouseRuleMutation } from '@/api/house-rules'
import { expansionOf } from '@/lib/utils/expansions'
import { expansionsHiding } from '@/lib/utils/house-rules'

interface Props {
  houseRule: HouseRule
  game: Game
}

const props = defineProps<Props>()

const { mutate: switchHouseRule, variables, isPending, isError } = useSwitchHouseRuleMutation()

// Shows the tapped state while it's being saved, and falls back to the saved one if that fails.
const active = computed(() => {
  if (isPending.value)
    return variables.value?.active

  return props.houseRule.active
})

const hiddenBy = computed(() => expansionsHiding(props.game, props.houseRule))

const switchKind = computed(() => {
  if (hiddenBy.value.length > 0)
    return 'yours-outlined'

  return 'yours'
})

const textId = useId()

function switchTo(active: boolean): void {
  switchHouseRule({ gameId: props.game.id, id: props.houseRule.id, active })
}
</script>

<template>
  <li>
    <div class="flex items-start gap-3">
      <HouseRuleCard
        :house-rule="houseRule"
        :edit-path="`/games/${game.id}/house-rules/${houseRule.id}`"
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

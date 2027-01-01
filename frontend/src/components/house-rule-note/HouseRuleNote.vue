<script setup lang="ts">
import type { Game, HouseRule } from 'contracts'
import { computed, useId } from 'vue'
import { HOUSE_RULE_LOOK_CLASSES, WHOLE_GAME_LABEL } from '@/lib/constants/house-rules'
import { expansionUnlessOfSection } from '@/lib/utils/house-rules'

interface Props {
  game: Game
  houseRules: HouseRule[]
  kind: 'block' | 'sticker'
}

const props = defineProps<Props>()

const title = computed(() => {
  if (props.kind === 'block')
    return `House rules · ${WHOLE_GAME_LABEL}`

  return 'House rule'
})

const titleId = useId()
</script>

<template>
  <div
    role="note"
    :aria-labelledby="titleId"
    class="rounded-2xl px-4 py-3.5"
    :class="{
      [HOUSE_RULE_LOOK_CLASSES]: kind === 'block',
      'rotate-[0.6deg] rounded-tl-md bg-house text-bg shadow-lg shadow-black/40': kind === 'sticker',
    }"
  >
    <p
      class="mb-1.5 flex items-center gap-2"
      :class="{ 'text-yours': kind === 'block' }"
    >
      <UIcon
        name="i-lucide-house"
        class="size-4.5 shrink-0"
      />
      <span
        :id="titleId"
        data-testid="house-rule-title"
        class="label"
      >{{ title }}</span>
    </p>
    <div class="divide-y divide-house/20">
      <HouseRuleNoteItem
        v-for="houseRule in houseRules"
        :key="houseRule.id"
        :house-rule="houseRule"
        :expansion="expansionUnlessOfSection(game, houseRule)"
        class="py-2.5 first:pt-0 last:pb-0"
      />
    </div>
  </div>
</template>

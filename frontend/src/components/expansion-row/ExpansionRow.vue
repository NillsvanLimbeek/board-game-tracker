<script setup lang="ts">
import type { Expansion, Game } from 'contracts'
import { computed } from 'vue'
import { useSwitchExpansionMutation } from '@/api/expansions'
import { useSwitchState } from '@/composables/use-switch-state'
import { expansionContentsLabel, houseRulesOfExpansion, sectionsOfExpansion } from '@/lib/utils/expansions'
import { sectionCountLabel } from '@/lib/utils/sections'

interface Props {
  game: Game
  expansion: Expansion
  renaming?: boolean
  listsSections?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  quickActions: []
  stopRenaming: []
}>()

const switchExpansion = useSwitchExpansionMutation()
const active = useSwitchState(switchExpansion, () => props.expansion.active)

const sections = computed(() => sectionsOfExpansion(props.game, props.expansion.id))

const contentsCount = computed(() => sections.value.length + houseRulesOfExpansion(props.game, props.expansion.id).length)

const description = computed(() => {
  if (!props.listsSections)
    return undefined

  return `${sectionCountLabel(sections.value)} · ${sections.value.map(({ heading }) => heading).join(', ')}`
})

function switchTo(active: boolean): void {
  switchExpansion.mutate({
    gameId: props.game.id,
    id: props.expansion.id,
    name: props.expansion.name,
    active,
  })
}
</script>

<template>
  <RenameExpansion
    v-if="renaming"
    :game="game"
    :expansion="expansion"
    @close="emit('stopRenaming')"
  />
  <BaseExpansionRow
    v-else
    :name="expansion.name"
    :description="description"
  >
    <span
      v-if="!listsSections"
      class="shrink-0 text-sm text-muted"
    >{{ expansionContentsLabel(contentsCount) }}</span>
    <BaseSwitch
      kind="expansion"
      :model-value="active"
      :aria-label="expansion.name"
      @update:model-value="switchTo"
    />
    <BaseQuickActionsButton
      v-if="!listsSections"
      :name="expansion.name"
      @click="emit('quickActions')"
    />
  </BaseExpansionRow>
</template>

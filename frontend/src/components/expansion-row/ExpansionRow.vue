<script setup lang="ts">
import type { Expansion, Game } from 'contracts'
import { computed } from 'vue'
import { useUpdateExpansionMutation } from '@/api/expansions'
import { ruleCountLabel, sectionsOfExpansion } from '@/lib/utils/expansions'
import { sectionCount } from '@/lib/utils/sections'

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

const { mutate: updateExpansion, variables, isPending, isError } = useUpdateExpansionMutation()

// Shows the tapped state while it's being saved, and falls back to the saved one if that fails.
const active = computed(() => {
  if (isPending.value)
    return variables.value?.changes.active

  return props.expansion.active
})

const sections = computed(() => sectionsOfExpansion(props.game, props.expansion.id))

const description = computed(() => {
  if (!props.listsSections)
    return undefined

  return `${sectionCount(sections.value)} · ${sections.value.map(({ heading }) => heading).join(', ')}`
})

function switchTo(active: boolean): void {
  updateExpansion({
    gameId: props.game.id,
    id: props.expansion.id,
    changes: { active },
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
    >{{ ruleCountLabel(sections.length) }}</span>
    <USwitch
      :model-value="active"
      :aria-label="expansion.name"
      size="xl"
      :ui="{ base: 'data-[state=checked]:bg-expansion data-[state=unchecked]:bg-text/20', thumb: 'bg-text' }"
      @update:model-value="switchTo"
    />
    <BaseQuickActionsButton
      v-if="!listsSections"
      :name="expansion.name"
      @click="emit('quickActions')"
    />
    <template
      v-if="isError"
      #below
    >
      <p
        role="alert"
        class="pb-3 text-sm text-stamp"
      >
        Couldn't save the switch. Try again.
      </p>
    </template>
  </BaseExpansionRow>
</template>

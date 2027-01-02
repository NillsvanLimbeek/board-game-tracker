<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { sectionsOfExpansion } from '@/lib/utils/expansions'
import { newSectionPath } from '@/lib/utils/page-paths'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const expansionsWithSections = computed(() =>
  props.game.expansions.filter(({ id }) => sectionsOfExpansion(props.game, id).length > 0),
)
</script>

<template>
  <div class="border-t border-raised px-5 pb-8">
    <WholeGameHouseRules
      :game="game"
      class="mt-5"
    />
    <BaseNotice
      icon="i-lucide-copy-x"
      icon-class="text-expansion"
    >
      <template #title>
        Every section is from an expansion that's off
      </template>
      <p class="mt-3 max-w-72 text-muted">
        Turn one on to read its rules here. Nothing has been deleted.
      </p>
    </BaseNotice>

    <h3 class="label mt-8 mb-3 text-muted">
      Hidden sections
    </h3>
    <ul class="flex flex-col gap-3">
      <ExpansionRow
        v-for="expansion in expansionsWithSections"
        :key="expansion.id"
        :game="game"
        :expansion="expansion"
        lists-sections
      />
    </ul>
    <BaseDashedButton
      block
      :to="newSectionPath(game.id)"
      icon="i-lucide-plus"
      class="mt-3 min-h-15 text-text"
    >
      Add a base-game section
    </BaseDashedButton>
  </div>
</template>

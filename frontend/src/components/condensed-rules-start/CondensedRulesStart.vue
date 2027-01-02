<script setup lang="ts">
import type { Game } from 'contracts'
import { useStartCondensedRulesMutation } from '@/api/condensed-rules'
import { STARTING_HEADINGS } from '@/lib/constants/condensed-rules'
import { newSectionPath } from '@/lib/utils/page-paths'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const { mutate: startCondensedRules, isPending, isError } = useStartCondensedRulesMutation()

function startWithSections(): void {
  startCondensedRules({
    gameId: props.game.id,
    headings: [...STARTING_HEADINGS],
  })
}
</script>

<template>
  <div class="border-t border-raised px-5 pb-8">
    <WholeGameHouseRules
      :game="game"
      class="mt-5"
    />
    <BaseNotice
      icon="i-lucide-notebook-pen"
      icon-class="text-game"
    >
      <template #title>
        No condensed rules yet
      </template>
      <p class="mt-3 text-muted">
        Write the bits you look up at the table.
      </p>
    </BaseNotice>

    <h3 class="label mt-8 mb-3 text-muted">
      How do you want to start?
    </h3>
    <BaseChoiceCard
      icon="i-lucide-text"
      title="Start with sections"
      highlighted
      :disabled="isPending"
      @click="startWithSections"
    >
      <span class="block text-base">Adds empty sections you fill in one by one.</span>
      <span class="mt-3 flex flex-wrap gap-2">
        <span
          v-for="heading in STARTING_HEADINGS"
          :key="heading"
          class="rounded-lg bg-text/10 px-3 py-1 text-sm font-semibold"
        >{{ heading }}</span>
      </span>
    </BaseChoiceCard>
    <BaseErrorLine
      v-if="isError"
      class="mt-3"
    >
      Couldn't add the Sections. Try again.
    </BaseErrorLine>
    <BaseChoiceCard
      icon="i-lucide-pencil"
      title="Start empty"
      :to="newSectionPath(game.id)"
      class="mt-3"
    >
      <span class="block text-base text-muted">Go straight to writing your first section.</span>
    </BaseChoiceCard>
  </div>
</template>

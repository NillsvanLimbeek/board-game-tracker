<script setup lang="ts">
import type { Game } from 'contracts'
import { useStartCondensedRulesMutation } from '@/api/condensed-rules'
import { STARTING_HEADINGS } from '@/lib/constants/condensed-rules'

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
    <StartWithSections
      :disabled="isPending"
      @click="startWithSections"
    />
    <p
      v-if="isError"
      role="alert"
      class="mt-3 text-sm text-stamp"
    >
      Couldn't add the Sections. Try again.
    </p>
    <StartEmpty
      :to="`/games/${game.id}/condensed-rules/new`"
      class="mt-3"
    />
  </div>
</template>

<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { compareByName } from '@/lib/utils/names'
import { editGamePath } from '@/lib/utils/page-paths'
import { playerCountLabel } from '@/lib/utils/player-count'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const emit = defineEmits<{
  back: []
}>()

const sortedTags = computed(() => props.game.tags.slice().sort(compareByName))

const subtitle = computed(() => {
  const details = [
    playerCountLabel(props.game),
  ]
  if (props.game.difficulty !== null)
    details.push(`Difficulty ${props.game.difficulty}`)

  return details.filter(Boolean).join(' · ')
})
</script>

<template>
  <BaseBanner
    :game="game"
    heading="h1"
    class="border-b-2 border-game px-5 pt-24 pb-6 text-display"
  >
    <template
      v-if="sortedTags.length"
      #pills
    >
      <BasePill
        v-for="tag in sortedTags"
        :key="tag.id"
        :label="tag.name"
        kind="tag"
      />
    </template>

    <template
      v-if="subtitle"
      #subtitle
    >
      {{ subtitle }}
    </template>

    <template #controls>
      <BaseIconButton
        aria-label="Back"
        icon="i-lucide-chevron-left"
        class="absolute top-6 left-5 bg-bg/60 hover:bg-bg"
        @click="emit('back')"
      />
      <BaseIconButton
        :to="editGamePath(game.id)"
        aria-label="Edit game"
        icon="i-lucide-pencil"
        class="absolute top-6 right-5 bg-bg/60 hover:bg-bg"
      />
    </template>
  </BaseBanner>
</template>

<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { compareByName } from '@/lib/utils/names'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const emit = defineEmits<{
  back: []
}>()

const sortedTags = computed(() => props.game.tags.slice().sort(compareByName))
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
      <BannerPill
        v-for="tag in sortedTags"
        :key="tag.id"
        :label="tag.name"
        kind="tag"
      />
    </template>

    <template
      v-if="game.difficulty !== null"
      #subtitle
    >
      Difficulty {{ game.difficulty }}
    </template>

    <template #controls>
      <UButton
        aria-label="Back"
        icon="i-lucide-chevron-left"
        color="neutral"
        variant="soft"
        class="absolute top-6 left-5 size-12 justify-center rounded-2xl bg-bg/60 text-text hover:bg-bg"
        @click="emit('back')"
      />
      <UButton
        :to="`/games/${game.id}/edit`"
        aria-label="Edit game"
        icon="i-lucide-pencil"
        color="neutral"
        variant="soft"
        class="absolute top-6 right-5 size-12 justify-center rounded-2xl bg-bg/60 text-text hover:bg-bg"
      />
    </template>
  </BaseBanner>
</template>

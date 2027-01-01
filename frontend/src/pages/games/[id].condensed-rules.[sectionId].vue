<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useBackFromSection } from '@/composables/use-back-from-section'
import { useGame } from '@/composables/use-game'
import { useLastDefined } from '@/composables/use-last-defined'

const route = useRoute('/games/[id].condensed-rules.[sectionId]')
const gameQuery = useGame(() => String(route.params.id))
const { game } = gameQuery
const lastKnownGame = useLastDefined(() => game.value)
const lastKnownSection = useLastDefined(() =>
  game.value?.sections.find(({ id }) => String(id) === route.params.sectionId))
const lastKnown = computed(() => {
  if (lastKnownGame.value && lastKnownSection.value)
    return { game: lastKnownGame.value, section: lastKnownSection.value }

  return undefined
})
const goBack = useBackFromSection(() => String(route.params.id), game)
</script>

<template>
  <GamePageStates
    :query="gameQuery"
    :content="lastKnown"
    missing-content-title="Section not found"
  >
    <template #default="{ content }">
      <SectionEditor
        :game="content.game"
        :section="content.section"
        @close="goBack"
      />
    </template>
    <template #skeleton>
      <GameFormSkeleton />
    </template>
  </GamePageStates>
</template>

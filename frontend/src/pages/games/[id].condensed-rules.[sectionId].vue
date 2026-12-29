<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBackFromSection } from '@/composables/use-back-from-section'
import { useFirstDefined } from '@/composables/use-first-defined'
import { useGame } from '@/composables/use-game'

const route = useRoute('/games/[id].condensed-rules.[sectionId]')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const opened = useFirstDefined(() => {
  const section = game.value?.sections.find(({ id }) => String(id) === route.params.sectionId)
  return game.value && section && { game: game.value, section }
})
const goBack = useBackFromSection(() => String(route.params.id), game)
</script>

<template>
  <SectionEditor
    v-if="opened"
    :game="opened.game"
    :section="opened.section"
    @close="goBack"
  />
  <GameFormSkeleton v-else-if="mayStillLoad" />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <GameNotFound v-else-if="!game" />
  <BaseGameMessage
    v-else
    title="Section not found"
  />
</template>

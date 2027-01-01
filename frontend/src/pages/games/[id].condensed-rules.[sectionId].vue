<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBackFromSection } from '@/composables/use-back-from-section'
import { useGame } from '@/composables/use-game'
import { useLastDefined } from '@/composables/use-last-defined'

const route = useRoute('/games/[id].condensed-rules.[sectionId]')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const lastKnownGame = useLastDefined(() => game.value)
const lastKnownSection = useLastDefined(() =>
  game.value?.sections.find(({ id }) => String(id) === route.params.sectionId))
const goBack = useBackFromSection(() => String(route.params.id), game)
</script>

<template>
  <SectionEditor
    v-if="lastKnownGame && lastKnownSection"
    :game="lastKnownGame"
    :section="lastKnownSection"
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

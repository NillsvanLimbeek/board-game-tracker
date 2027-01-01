<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { useLastDefined } from '@/composables/use-last-defined'

const route = useRoute('/games/[id].condensed-rules.arrange')
const router = useRouter()
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const lastGameWithSections = useLastDefined(() => {
  if (game.value && game.value.sections.length > 0)
    return game.value
})
const backToRules = useBack(() => `/games/${route.params.id}/condensed-rules`)
</script>

<template>
  <SectionArranger
    v-if="lastGameWithSections"
    :game="game ?? lastGameWithSections"
    @close="backToRules"
    @edit="sectionId => router.push(`/games/${route.params.id}/condensed-rules/${sectionId}`)"
  />
  <GameFormSkeleton v-else-if="mayStillLoad" />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <GameNotFound v-else-if="!game" />
  <BaseGameMessage
    v-else
    title="No sections yet"
  />
</template>

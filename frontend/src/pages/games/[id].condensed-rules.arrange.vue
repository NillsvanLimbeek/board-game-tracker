<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { useLastDefined } from '@/composables/use-last-defined'
import { condensedRulesPath, sectionPath } from '@/lib/utils/page-paths'

const route = useRoute('/games/[id].condensed-rules.arrange')
const router = useRouter()
const gameQuery = useGame(() => String(route.params.id))
const { game } = gameQuery
const lastGameWithSections = useLastDefined(() => {
  if (game.value && game.value.sections.length > 0)
    return game.value
})
const shownGame = computed(() => {
  if (!lastGameWithSections.value)
    return undefined

  return game.value ?? lastGameWithSections.value
})
const backToRules = useBack(() => condensedRulesPath(String(route.params.id)))
</script>

<template>
  <GamePageStates
    :query="gameQuery"
    :content="shownGame"
    missing-content-title="No sections yet"
  >
    <template #default="{ content }">
      <SectionArranger
        :game="content"
        @close="backToRules"
        @edit="sectionId => router.push(sectionPath(String(route.params.id), sectionId))"
      />
    </template>
    <template #skeleton>
      <GameFormSkeleton />
    </template>
  </GamePageStates>
</template>

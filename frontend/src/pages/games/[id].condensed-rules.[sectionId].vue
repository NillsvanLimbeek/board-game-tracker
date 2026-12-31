<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useBackFromSection } from '@/composables/use-back-from-section'
import { useFirstDefined } from '@/composables/use-first-defined'
import { useGame } from '@/composables/use-game'

const route = useRoute('/games/[id].condensed-rules.[sectionId]')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const openedSection = useFirstDefined(() =>
  game.value?.sections.find(({ id }) => String(id) === route.params.sectionId))
const lastKnownGame = computed<Game | undefined>(previous => game.value ?? previous)
const goBack = useBackFromSection(() => String(route.params.id), game)
</script>

<template>
  <SectionEditor
    v-if="openedSection && lastKnownGame"
    :game="lastKnownGame"
    :section="openedSection"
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

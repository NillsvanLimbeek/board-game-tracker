<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { useBackToLibrary } from '@/composables/use-back-to-library'
import { useGame } from '@/composables/use-game'
import { rememberLastOpenedGame } from '@/lib/utils/last-opened'

const route = useRoute('/games/[id]')
const { game, mayStillLoad, loadFailed, retry } = useGame(() => String(route.params.id))
const backToLibrary = useBackToLibrary()

watch(() => game.value?.id, (id) => {
  if (id !== undefined)
    rememberLastOpenedGame(id)
}, { immediate: true })
</script>

<template>
  <main>
    <template v-if="game">
      <GameHeader
        :game="game"
        @back="backToLibrary"
      />
      <div class="flex flex-col gap-8 px-5 pt-6 pb-8">
        <div class="flex flex-col gap-3">
          <CondensedRulesCard :game="game" />
          <HouseRulesCard :game="game" />
        </div>
        <ExpansionList :game="game" />
      </div>
    </template>
    <GameHeaderSkeleton v-else-if="mayStillLoad" />
    <GameLoadError
      v-else-if="loadFailed"
      @retry="retry"
    />
    <GameNotFound v-else />
  </main>
</template>

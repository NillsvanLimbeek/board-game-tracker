<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { useBackToLibrary } from '@/composables/use-back-to-library'
import { useGame } from '@/composables/use-game'
import { rememberLastOpenedGame } from '@/lib/utils/last-opened'

const route = useRoute('/games/[id]')
const gameQuery = useGame(() => String(route.params.id))
const backToLibrary = useBackToLibrary()

watch(() => gameQuery.game.value?.id, (id) => {
  if (id !== undefined)
    rememberLastOpenedGame(id)
}, { immediate: true })
</script>

<template>
  <main>
    <GamePageStates
      :query="gameQuery"
      :content="gameQuery.game.value"
    >
      <template #default="{ content: game }">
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
      <template #skeleton>
        <GameHeaderSkeleton />
      </template>
    </GamePageStates>
  </main>
</template>

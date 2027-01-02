<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useBack } from '@/composables/use-back'
import { useGame } from '@/composables/use-game'
import { gamePath } from '@/lib/utils/page-paths'

const route = useRoute('/games/[id].house-rules')
const gameQuery = useGame(() => String(route.params.id))
const backToGame = useBack(() => gamePath(String(route.params.id)))
</script>

<template>
  <GamePageStates
    :query="gameQuery"
    :content="gameQuery.game.value"
  >
    <template #default="{ content: game }">
      <main>
        <HouseRulesHeader
          :game="game"
          @back="backToGame"
        />
        <div class="border-t border-raised px-5 pt-4 pb-8">
          <HouseRulesList
            v-if="game.houseRules.length > 0"
            :game="game"
          />
          <HouseRulesEmpty
            v-else
            :game-id="game.id"
          />
        </div>
      </main>
    </template>
    <template #skeleton>
      <RulesSkeleton label="Loading the House rules" />
    </template>
  </GamePageStates>
</template>

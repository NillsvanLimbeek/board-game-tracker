<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { useLinkVia } from '@/composables/use-link-via'
import { condensedRulesPath, gamePath } from '@/lib/utils/page-paths'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const toGame = computed(() => gamePath(props.game.id))
const toRules = computed(() => condensedRulesPath(props.game.id))
const openRules = useLinkVia(toRules, toGame)
</script>

<template>
  <BaseBanner
    data-testid="hero-card"
    :game="game"
    heading="h2"
    class="rounded-3xl border-2 border-game p-5 text-3xl shadow-[0_0_40px_-4px] shadow-game/40 [--coin-top:20%]"
  >
    <template #pills>
      <BasePill
        label="Last opened"
        kind="status"
      />
    </template>

    <template #controls>
      <BaseCompactButton
        v-if="game.sections.length > 0"
        :to="toRules"
        label="Open rules"
        color="game"
        class="mt-5"
        @click="openRules"
      />
      <BaseCompactButton
        v-else
        :to="toGame"
        label="Open game"
        color="game"
        class="mt-5"
      />
    </template>
  </BaseBanner>
</template>

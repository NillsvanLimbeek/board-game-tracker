<script setup lang="ts">
import type { Game } from 'contracts'
import type { HouseRuleGroup } from '@/lib/types/house-rules'
import { useId } from 'vue'

interface Props {
  group: HouseRuleGroup
  game: Game
}

defineProps<Props>()

const headingId = useId()
</script>

<template>
  <section :aria-labelledby="headingId">
    <div class="mb-3 flex items-center gap-3 after:h-px after:min-w-4 after:flex-1 after:bg-raised">
      <h2
        :id="headingId"
        class="label min-w-0 wrap-break-word text-muted"
      >
        {{ group.heading }}
      </h2>
    </div>
    <ul class="flex flex-col gap-2">
      <HouseRuleRow
        v-for="houseRule in group.houseRules"
        :key="houseRule.id"
        :house-rule="houseRule"
        :game="game"
      />
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { HouseRuleGroup } from '@/lib/types/house-rules'
import { useId } from 'vue'

interface Props {
  group: HouseRuleGroup
  gameId: number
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
      <li
        v-for="houseRule in group.houseRules"
        :key="houseRule.id"
      >
        <HouseRuleCard
          :house-rule="houseRule"
          :edit-path="`/games/${gameId}/house-rules/${houseRule.id}`"
        />
      </li>
    </ul>
  </section>
</template>

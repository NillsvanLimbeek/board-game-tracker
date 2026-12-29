<script setup lang="ts">
import type { HouseRule } from 'contracts'
import { HOUSE_RULE_LOOK_CLASSES } from '@/lib/constants/house-rules'

interface Props {
  houseRule: HouseRule
  editPath: string
}

defineProps<Props>()
</script>

<template>
  <RouterLink
    :to="editPath"
    class="flex items-start gap-3 rounded-2xl p-4"
    :class="HOUSE_RULE_LOOK_CLASSES"
  >
    <BaseMarkdownText
      data-testid="house-rule-text"
      :markdown="houseRule.text"
      class="min-w-0 flex-1"
    />
    <UIcon
      name="i-lucide-chevron-right"
      class="mt-0.5 size-5 shrink-0 opacity-60"
    />
  </RouterLink>
</template>

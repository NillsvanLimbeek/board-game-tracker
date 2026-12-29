<script setup lang="ts">
import type { HouseRule } from 'contracts'
import { HOUSE_RULE_LOOK_CLASSES } from '@/lib/constants/house-rules'

interface Props {
  houseRule: HouseRule
  editPath: string
  textId: string
  off: boolean
}

defineProps<Props>()
</script>

<template>
  <RouterLink
    :to="editPath"
    class="flex items-start gap-3 rounded-2xl p-4"
    :class="{
      [HOUSE_RULE_LOOK_CLASSES]: !off,
      'bg-card text-muted/75': off,
    }"
  >
    <div class="min-w-0 flex-1">
      <BaseMarkdownText
        :id="textId"
        data-testid="house-rule-text"
        :markdown="houseRule.text"
        :class="{ 'line-through': off }"
      />
      <p
        v-if="off"
        class="mt-3 w-fit rounded-md bg-raised px-2 py-1 text-sm font-medium text-muted"
      >
        Off · not used
      </p>
    </div>
    <UIcon
      name="i-lucide-chevron-right"
      class="mt-0.5 size-5 shrink-0 opacity-60"
    />
  </RouterLink>
</template>

<script setup lang="ts">
import { STARTING_HEADINGS } from '@/lib/constants/condensed-rules'
</script>

<template>
  <BaseChoiceCard
    icon="i-lucide-text"
    title="Start with sections"
    highlighted
  >
    <span class="block text-base">Adds empty sections you fill in one by one.</span>
    <span class="mt-3 flex flex-wrap gap-2">
      <StartingHeading
        v-for="heading in STARTING_HEADINGS"
        :key="heading"
        :heading="heading"
      />
    </span>
  </BaseChoiceCard>
</template>

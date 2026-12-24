<script setup lang="ts">
import { STARTING_HEADINGS } from '@/lib/constants/condensed-rules'
</script>

<template>
  <button
    type="button"
    class="w-full cursor-pointer rounded-3xl border-2 border-game bg-game-tint p-5 text-left disabled:cursor-default disabled:opacity-60"
  >
    <span class="flex items-center gap-3 font-display text-xl">
      <UIcon
        name="i-lucide-text"
        class="size-6 text-game"
      />
      Start with sections
      <UIcon
        name="i-lucide-chevron-right"
        class="ml-auto size-6 text-game"
      />
    </span>
    <span class="mt-2 block text-base">Adds empty sections you fill in one by one.</span>
    <span class="mt-3 flex flex-wrap gap-2">
      <StartingHeading
        v-for="heading in STARTING_HEADINGS"
        :key="heading"
        :heading="heading"
      />
    </span>
  </button>
</template>

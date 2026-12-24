<script setup lang="ts">
import type { Section } from 'contracts'
import { hasText } from '@/lib/utils/sections'

interface Props {
  section: Section
}

defineProps<Props>()
</script>

<template>
  <section class="py-6">
    <h2
      class="section wrap-break-word"
      :class="{
        'text-game': hasText(section),
        'text-muted/40': !hasText(section),
      }"
    >
      {{ section.heading }}
    </h2>
    <SectionText
      v-if="hasText(section)"
      :markdown="section.text"
      class="mt-2"
    />
  </section>
</template>

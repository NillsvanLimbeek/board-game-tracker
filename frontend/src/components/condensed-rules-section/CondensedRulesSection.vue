<script setup lang="ts">
import type { Section } from 'contracts'
import { hasText } from '@/lib/utils/sections'

interface Props {
  section: Section
  editPath: string
}

defineProps<Props>()
</script>

<template>
  <section class="py-6">
    <div class="flex items-start gap-3">
      <h2
        class="section min-w-0 flex-1 wrap-break-word"
        :class="{
          'text-game': hasText(section),
          'text-muted/40': !hasText(section),
        }"
      >
        {{ section.heading }}
      </h2>
      <UButton
        :to="editPath"
        :aria-label="`Edit ${section.heading}`"
        icon="i-lucide-pencil"
        color="neutral"
        variant="ghost"
        class="-my-1.5 size-11 shrink-0 justify-center rounded-xl text-muted/70 hover:bg-card"
      />
    </div>
    <SectionText
      v-if="hasText(section)"
      :markdown="section.text"
      class="mt-2"
    />
    <UButton
      v-else
      :to="editPath"
      :aria-label="`Add text to ${section.heading}`"
      icon="i-lucide-plus"
      size="xl"
      color="neutral"
      variant="ghost"
      class="mt-2 rounded-2xl border-2 border-dashed border-raised px-5 py-3 text-base font-semibold text-muted hover:bg-card"
    >
      Add text
    </UButton>
  </section>
</template>

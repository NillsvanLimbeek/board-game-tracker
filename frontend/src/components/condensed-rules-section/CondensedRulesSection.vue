<script setup lang="ts">
import type { Expansion, Section } from 'contracts'
import { hasText } from '@/lib/utils/sections'

interface Props {
  section: Section
  expansion?: Expansion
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
      <BasePill
        v-if="expansion"
        kind="expansion"
        :label="expansion.name"
        class="mt-1 max-w-1/2"
      />
      <BaseIconButton
        ghost
        :to="editPath"
        :aria-label="`Edit ${section.heading}`"
        icon="i-lucide-pencil"
        size="md"
        class="-my-1.5 text-muted/70"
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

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
    <BaseDashedButton
      v-else
      :to="editPath"
      :aria-label="`Add text to ${section.heading}`"
      icon="i-lucide-plus"
      class="mt-2 py-3 text-muted"
    >
      Add text
    </BaseDashedButton>
  </section>
</template>

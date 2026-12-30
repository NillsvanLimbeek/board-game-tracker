<script setup lang="ts">
import type { Expansion, HouseRule, Section } from 'contracts'
import { MUTED_ITALICS_CLASS } from '@/lib/constants/markdown'
import { hasText } from '@/lib/utils/sections'

interface Props {
  section: Section
  expansion?: Expansion
  houseRules: HouseRule[]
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
    <BaseMarkdownText
      v-if="hasText(section)"
      data-testid="section-text"
      :markdown="section.text"
      class="mt-2"
      :class="MUTED_ITALICS_CLASS"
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
    <HouseRuleNote
      v-for="houseRule in houseRules"
      :key="houseRule.id"
      kind="sticker"
      :house-rules="[houseRule]"
      class="mt-3 ml-5"
    />
  </section>
</template>

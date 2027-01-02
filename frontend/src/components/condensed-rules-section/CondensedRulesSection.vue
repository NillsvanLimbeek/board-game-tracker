<script setup lang="ts">
import type { Game, Section } from 'contracts'
import { computed } from 'vue'
import { MUTED_ITALICS_CLASS } from '@/lib/constants/markdown'
import { expansionOf } from '@/lib/utils/expansions'
import { applyingHouseRulesOfSection } from '@/lib/utils/house-rules'
import { sectionPath } from '@/lib/utils/page-paths'
import { hasText } from '@/lib/utils/sections'

interface Props {
  game: Game
  section: Section
}

const props = defineProps<Props>()

const expansion = computed(() => expansionOf(props.game, props.section))
const houseRules = computed(() => applyingHouseRulesOfSection(props.game, props.section.id))
const editPath = computed(() => sectionPath(props.game.id, props.section.id))
</script>

<template>
  <section class="py-6">
    <div class="flex items-start gap-3">
      <BaseLabelledHeading
        :label="expansion?.name"
        align="start"
        class="min-w-0 flex-1"
      >
        <h2
          class="section"
          :class="{
            'text-game': hasText(section),
            'text-muted/40': !hasText(section),
          }"
        >
          {{ section.heading }}
        </h2>
      </BaseLabelledHeading>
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
      :game="game"
      :house-rules="[houseRule]"
      class="mt-3 ml-5"
    />
  </section>
</template>

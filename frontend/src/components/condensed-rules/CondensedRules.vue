<script setup lang="ts">
import type { Game } from 'contracts'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useOnScroll } from '@/composables/use-on-scroll'
import { CURRENT_SECTION_MARGIN_PX } from '@/lib/constants/condensed-rules'
import { expansionOf } from '@/lib/utils/expansions'
import { applyingHouseRulesOfSection } from '@/lib/utils/house-rules'
import { visibleSections } from '@/lib/utils/sections'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const sections = computed(() => visibleSections(props.game))

const chips = useTemplateRef('chips')
const currentSectionId = ref<number>()

function sectionElement(id: number): HTMLElement | null {
  return document.getElementById(`section-${id}`)
}

function updateCurrentSection(): void {
  const chipsBottom = chips.value?.$el.getBoundingClientRect().bottom ?? 0
  const reached = sections.value.filter(({ id }) => {
    const top = sectionElement(id)?.getBoundingClientRect().top
    return top !== undefined && top <= chipsBottom + CURRENT_SECTION_MARGIN_PX
  })
  currentSectionId.value = (reached.at(-1) ?? sections.value[0])?.id
}

useOnScroll(updateCurrentSection)
watch(sections, updateCurrentSection, { flush: 'post' })
</script>

<template>
  <div>
    <SectionChips
      ref="chips"
      :sections="sections"
      :current-section-id="currentSectionId"
      class="sticky top-rules-bar z-10 h-rules-chips border-b border-raised bg-bg"
      @select="sectionElement($event)?.scrollIntoView()"
    />
    <WholeGameHouseRules
      :game="game"
      class="mx-5 mt-5"
    />
    <div class="divide-y divide-raised px-5">
      <CondensedRulesSection
        v-for="section in sections"
        :id="`section-${section.id}`"
        :key="section.id"
        :section="section"
        :expansion="expansionOf(game, section)"
        :house-rules="applyingHouseRulesOfSection(game, section.id)"
        :edit-path="`/games/${game.id}/condensed-rules/${section.id}`"
        class="scroll-mt-[calc(var(--spacing-rules-bar)+var(--spacing-rules-chips))] last:min-h-[calc(100dvh-var(--spacing-rules-bar)-var(--spacing-rules-chips))]"
      />
    </div>
  </div>
</template>

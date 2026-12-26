<script setup lang="ts">
import type { Section } from 'contracts'
import { ref, useTemplateRef, watch } from 'vue'
import { useOnScroll } from '@/composables/use-on-scroll'
import { CURRENT_SECTION_MARGIN_PX } from '@/lib/constants/condensed-rules'

interface Props {
  gameId: number
  sections: Section[]
}

const props = defineProps<Props>()

const chips = useTemplateRef('chips')
const currentSectionId = ref<number>()

function sectionElement(id: number): HTMLElement | null {
  return document.getElementById(`section-${id}`)
}

function updateCurrentSection(): void {
  const chipsBottom = chips.value?.$el.getBoundingClientRect().bottom ?? 0
  const reached = props.sections.filter(({ id }) => {
    const top = sectionElement(id)?.getBoundingClientRect().top
    return top !== undefined && top <= chipsBottom + CURRENT_SECTION_MARGIN_PX
  })
  currentSectionId.value = (reached.at(-1) ?? props.sections[0])?.id
}

useOnScroll(updateCurrentSection)
watch(() => props.sections, updateCurrentSection, { flush: 'post' })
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
    <div class="divide-y divide-raised px-5">
      <CondensedRulesSection
        v-for="section in sections"
        :id="`section-${section.id}`"
        :key="section.id"
        :section="section"
        :edit-path="`/games/${gameId}/condensed-rules/${section.id}`"
        class="scroll-mt-[calc(var(--spacing-rules-bar)+var(--spacing-rules-chips))] last:min-h-[calc(100dvh-var(--spacing-rules-bar)-var(--spacing-rules-chips))]"
      />
    </div>
  </div>
</template>

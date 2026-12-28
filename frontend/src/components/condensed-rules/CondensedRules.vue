<script setup lang="ts">
import type { Game } from 'contracts'
import { ref, useTemplateRef, watch } from 'vue'
import { useOnScroll } from '@/composables/use-on-scroll'
import { CURRENT_SECTION_MARGIN_PX } from '@/lib/constants/condensed-rules'
import { expansionOf } from '@/lib/utils/expansions'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const chips = useTemplateRef('chips')
const currentSectionId = ref<number>()

function sectionElement(id: number): HTMLElement | null {
  return document.getElementById(`section-${id}`)
}

function updateCurrentSection(): void {
  const chipsBottom = chips.value?.$el.getBoundingClientRect().bottom ?? 0
  const reached = props.game.sections.filter(({ id }) => {
    const top = sectionElement(id)?.getBoundingClientRect().top
    return top !== undefined && top <= chipsBottom + CURRENT_SECTION_MARGIN_PX
  })
  currentSectionId.value = (reached.at(-1) ?? props.game.sections[0])?.id
}

useOnScroll(updateCurrentSection)
watch(() => props.game.sections, updateCurrentSection, { flush: 'post' })
</script>

<template>
  <div>
    <SectionChips
      ref="chips"
      :sections="game.sections"
      :current-section-id="currentSectionId"
      class="sticky top-rules-bar z-10 h-rules-chips border-b border-raised bg-bg"
      @select="sectionElement($event)?.scrollIntoView()"
    />
    <div class="divide-y divide-raised px-5">
      <CondensedRulesSection
        v-for="section in game.sections"
        :id="`section-${section.id}`"
        :key="section.id"
        :section="section"
        :expansion="expansionOf(game, section)"
        :edit-path="`/games/${game.id}/condensed-rules/${section.id}`"
        class="scroll-mt-[calc(var(--spacing-rules-bar)+var(--spacing-rules-chips))] last:min-h-[calc(100dvh-var(--spacing-rules-bar)-var(--spacing-rules-chips))]"
      />
    </div>
  </div>
</template>

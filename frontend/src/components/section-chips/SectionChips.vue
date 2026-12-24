<script setup lang="ts">
import type { Section } from 'contracts'
import { useTemplateRef, watch } from 'vue'

interface Props {
  sections: Section[]
  currentSectionId?: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  select: [sectionId: number]
}>()

const nav = useTemplateRef<HTMLElement>('nav')

// Not with the chip's `scrollIntoView()`, which can also scroll the page.
watch(() => props.currentSectionId, () => {
  const chip = nav.value?.querySelector('[aria-current]')
  const row = chip?.parentElement
  if (!chip || !row)
    return
  const chipBox = chip.getBoundingClientRect()
  const rowBox = row.getBoundingClientRect()
  row.scrollLeft += chipBox.left + chipBox.width / 2 - rowBox.left - rowBox.width / 2
}, { flush: 'post' })
</script>

<template>
  <nav
    ref="nav"
    aria-label="Sections"
  >
    <BaseChipRow class="scroll-smooth motion-reduce:scroll-auto">
      <SectionChip
        v-for="section in sections"
        :key="section.id"
        :section="section"
        :current="section.id === currentSectionId"
        @click="emit('select', section.id)"
      />
    </BaseChipRow>
  </nav>
</template>

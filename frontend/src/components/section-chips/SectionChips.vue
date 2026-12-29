<script setup lang="ts">
import type { Section } from 'contracts'
import { useTemplateRef, watch } from 'vue'
import { centerInRow } from '@/lib/utils/scroll'

interface Props {
  sections: Section[]
  currentSectionId?: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  select: [sectionId: number]
}>()

const nav = useTemplateRef<HTMLElement>('nav')

watch(() => props.currentSectionId, () => {
  const chip = nav.value?.querySelector('[aria-current]')
  if (chip)
    centerInRow(chip)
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

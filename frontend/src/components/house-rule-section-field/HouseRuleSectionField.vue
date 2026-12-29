<script setup lang="ts">
import type { HouseRule, Section } from 'contracts'
import { computed, onMounted, useTemplateRef } from 'vue'
import { WHOLE_GAME_LABEL } from '@/lib/constants/house-rules'
import { centerInRow } from '@/lib/utils/scroll'

interface Props {
  sections: Section[]
}

const props = defineProps<Props>()

const sectionId = defineModel<HouseRule['sectionId']>({ required: true })

const choices = computed(() => [
  { id: null, name: WHOLE_GAME_LABEL },
  ...props.sections.map(({ id, heading }) => ({ id, name: heading })),
])

const field = useTemplateRef<HTMLElement>('field')

onMounted(() => {
  const chosenChip = field.value?.querySelector('[aria-pressed="true"]')
  if (chosenChip)
    centerInRow(chosenChip)
})
</script>

<template>
  <div ref="field">
    <BaseChipField
      v-model="sectionId"
      label="Section"
      :choices="choices"
      chosen-class="bg-text text-bg hover:bg-text"
    />
  </div>
</template>

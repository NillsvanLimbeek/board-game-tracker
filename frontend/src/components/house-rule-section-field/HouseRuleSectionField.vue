<script setup lang="ts">
import type { HouseRule, Section } from 'contracts'
import { computed } from 'vue'
import { WHOLE_GAME_LABEL } from '@/lib/constants/house-rules'

interface Props {
  sections: Section[]
}

const props = defineProps<Props>()

const sectionId = defineModel<HouseRule['sectionId']>({ required: true })

const choices = computed(() => [
  { id: null, name: WHOLE_GAME_LABEL },
  ...props.sections.map(({ id, heading }) => ({ id, name: heading })),
])
</script>

<template>
  <BaseChipField
    v-model="sectionId"
    label="Section"
    :choices="choices"
    chosen-class="bg-text text-bg hover:bg-text"
  />
</template>

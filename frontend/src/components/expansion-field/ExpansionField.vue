<script setup lang="ts">
import type { Expansion, Section } from 'contracts'
import { computed } from 'vue'
import { EXPANSION_LOOK_CLASSES } from '@/lib/constants/expansions'
import { expansionsOffLabel } from '@/lib/utils/expansions'

interface Props {
  expansions: Expansion[]
  hiddenItem: 'section' | 'rule'
  hiddenBy: Expansion[]
  filledIn?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  choose: []
}>()

const expansionId = defineModel<Section['expansionId']>({ required: true })

const choices = computed(() => [
  { id: null, name: 'Base game' },
  ...props.expansions,
])
</script>

<template>
  <BaseChipField
    v-model="expansionId"
    label="Expansion"
    :choices="choices"
    :chosen-class="`${EXPANSION_LOOK_CLASSES} hover:bg-expansion/25`"
    @choose="emit('choose')"
  >
    <div role="status">
      <BaseIconLine
        v-if="hiddenBy.length > 0"
        icon="i-lucide-eye-off"
        class="mt-2 rounded-xl border-2 border-expansion/70 bg-expansion/15 px-4 py-3"
      >
        <strong class="font-semibold">{{ expansionsOffLabel(hiddenBy) }}</strong>, so this {{ hiddenItem }} is hidden for now.
      </BaseIconLine>
      <BaseIconLine
        v-else-if="filledIn"
        icon="i-lucide-check"
        class="mt-2 text-muted"
      >
        Filled in from the section. Tap to change.
      </BaseIconLine>
    </div>
  </BaseChipField>
</template>

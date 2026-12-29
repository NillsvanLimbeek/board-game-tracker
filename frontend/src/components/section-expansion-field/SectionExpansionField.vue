<script setup lang="ts">
import type { Expansion, Section } from 'contracts'
import { computed } from 'vue'
import { EXPANSION_LOOK_CLASSES } from '@/lib/constants/expansions'
import { expansionOf } from '@/lib/utils/expansions'

interface Props {
  expansions: Expansion[]
}

const props = defineProps<Props>()

const expansionId = defineModel<Section['expansionId']>({ required: true })

const choices = computed(() => [
  { id: null, name: 'Base game' },
  ...props.expansions,
])

const chosenExpansion = computed(() => expansionOf(props, { expansionId: expansionId.value }))
</script>

<template>
  <BaseChipField
    v-model="expansionId"
    label="Expansion"
    :choices="choices"
    :chosen-class="`${EXPANSION_LOOK_CLASSES} hover:bg-expansion/25`"
  >
    <p
      role="status"
      class="text-sm text-muted"
    >
      <span
        v-if="chosenExpansion?.active === false"
        class="mt-2 block"
      >{{ chosenExpansion.name }} is off, so this section is hidden for now.</span>
    </p>
  </BaseChipField>
</template>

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
  <div
    role="group"
    aria-labelledby="section-expansion-label"
  >
    <p class="mb-1 text-muted">
      <span
        id="section-expansion-label"
        class="label"
      >Expansion</span>
      <span class="text-sm"> · optional</span>
    </p>
    <BaseChipRow class="-mx-5">
      <BaseChip
        v-for="{ id, name } in choices"
        :key="id ?? 'base-game'"
        :aria-pressed="id === expansionId"
        :class="{
          [EXPANSION_LOOK_CLASSES]: id === expansionId,
          'hover:bg-expansion/25': id === expansionId,
          'bg-card text-text hover:bg-raised': id !== expansionId,
        }"
        @click="expansionId = id"
      >
        {{ name }}
      </BaseChip>
    </BaseChipRow>
    <p
      role="status"
      class="text-sm text-muted"
    >
      <span
        v-if="chosenExpansion?.active === false"
        class="mt-2 block"
      >{{ chosenExpansion.name }} is off, so this section is hidden for now.</span>
    </p>
  </div>
</template>

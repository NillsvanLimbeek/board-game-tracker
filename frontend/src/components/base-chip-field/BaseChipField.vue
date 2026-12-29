<script setup lang="ts">
import { useId } from 'vue'

interface Props {
  label: string
  choices: { id: number | null, name: string }[]
  chosenClass: string
}

defineProps<Props>()

const chosenId = defineModel<number | null>({ required: true })

const labelId = useId()
</script>

<template>
  <div
    role="group"
    :aria-labelledby="labelId"
  >
    <p class="mb-1 text-muted">
      <span
        :id="labelId"
        class="label"
      >{{ label }}</span>
      <span class="text-sm"> · optional</span>
    </p>
    <BaseChipRow class="-mx-5">
      <BaseChip
        v-for="{ id, name } in choices"
        :key="id ?? 'none'"
        :aria-pressed="id === chosenId"
        :class="{
          [chosenClass]: id === chosenId,
          'bg-card text-text hover:bg-raised': id !== chosenId,
        }"
        @click="chosenId = id"
      >
        {{ name }}
      </BaseChip>
    </BaseChipRow>
    <slot />
  </div>
</template>

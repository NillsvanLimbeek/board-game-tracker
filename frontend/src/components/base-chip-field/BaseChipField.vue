<script setup lang="ts">
import { onMounted, useId, useTemplateRef, watch } from 'vue'
import { centerInRow } from '@/lib/utils/scroll'

interface Props {
  label: string
  choices: { id: number | null, name: string }[]
  chosenClass: string
}

defineProps<Props>()

const emit = defineEmits<{
  choose: []
}>()

const chosenId = defineModel<number | null>({ required: true })

const labelId = useId()

const field = useTemplateRef<HTMLElement>('field')

function showChosenChip(): void {
  const chosenChip = field.value?.querySelector('[aria-pressed="true"]')
  if (chosenChip)
    centerInRow(chosenChip)
}
let touched = false
function keepScroll(): void {
  touched = true
}
onMounted(async () => {
  showChosenChip()
  // The chips change width when the web font replaces the fallback.
  await document.fonts.ready
  if (!touched)
    showChosenChip()
})

// A tapped chip stays under the finger. One chosen from outside can be out of view.
let tapped = false
watch(chosenId, () => {
  if (!tapped)
    showChosenChip()
  tapped = false
}, { flush: 'post' })

function choose(id: number | null): void {
  tapped = id !== chosenId.value
  chosenId.value = id
  emit('choose')
}
</script>

<template>
  <div
    ref="field"
    role="group"
    :aria-labelledby="labelId"
    @pointerdown="keepScroll"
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
        @click="choose(id)"
      >
        {{ name }}
      </BaseChip>
    </BaseChipRow>
    <slot />
  </div>
</template>

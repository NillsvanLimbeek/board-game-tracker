<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue?: boolean
  kind: 'expansion' | 'yours' | 'yours-outlined'
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [on: boolean]
}>()

// `bg-muted` would be Nuxt UI's dark surface, so our muted text colour is `bg-(--color-muted)`.
const ui = computed(() => {
  if (props.kind === 'expansion') {
    return {
      base: 'data-[state=checked]:bg-expansion data-[state=unchecked]:bg-text/20',
      thumb: 'bg-text',
    }
  }

  if (props.kind === 'yours-outlined') {
    return {
      base: 'data-[state=checked]:border-yours data-[state=checked]:bg-transparent data-[state=unchecked]:bg-text/20',
      // The see-through border is the gap: a smaller thumb would need its own positions.
      thumb: 'data-[state=checked]:border data-[state=checked]:border-transparent data-[state=checked]:bg-yours data-[state=checked]:bg-clip-padding data-[state=unchecked]:bg-(--color-muted)',
    }
  }

  return {
    base: 'data-[state=checked]:bg-yours data-[state=unchecked]:bg-text/20',
    thumb: 'data-[state=unchecked]:bg-(--color-muted)',
  }
})
</script>

<template>
  <USwitch
    :model-value="modelValue"
    size="xl"
    :ui="ui"
    @update:model-value="on => emit('update:modelValue', on)"
  />
</template>

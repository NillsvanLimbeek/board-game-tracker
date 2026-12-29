<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue?: boolean
  kind: 'expansion' | 'yours'
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [on: boolean]
}>()

const ui = computed(() => {
  if (props.kind === 'expansion') {
    return {
      base: 'data-[state=checked]:bg-expansion data-[state=unchecked]:bg-text/20',
      thumb: 'bg-text',
    }
  }

  return {
    base: 'data-[state=checked]:bg-yours data-[state=unchecked]:bg-text/20',
    // `bg-muted` would be Nuxt UI's dark surface, not our muted text colour.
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

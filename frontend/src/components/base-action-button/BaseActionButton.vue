<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  icon?: string
  kind?: 'neutral' | 'danger' | 'solid-danger'
}

const { kind = 'neutral' } = defineProps<Props>()

const variant = computed(() => {
  if (kind === 'danger')
    return 'outline'
  if (kind === 'solid-danger')
    return 'solid'

  return 'soft'
})

const ui = computed(() => {
  if (kind === 'neutral')
    return { leadingIcon: 'text-muted' }

  return undefined
})
</script>

<template>
  <UButton
    block
    :icon="icon"
    size="xl"
    color="neutral"
    :variant="variant"
    class="gap-4 rounded-2xl px-5 py-4 text-lg font-semibold"
    :class="{
      'bg-raised text-text hover:bg-card': kind === 'neutral',
      'bg-transparent text-stamp ring-2 ring-stamp/30 hover:bg-stamp/10': kind === 'danger',
      'bg-stamp text-bg hover:bg-stamp/90 active:bg-stamp/90 disabled:bg-stamp aria-disabled:bg-stamp': kind === 'solid-danger',
    }"
    :ui="ui"
  >
    <slot />
  </UButton>
</template>

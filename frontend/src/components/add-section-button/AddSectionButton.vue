<script setup lang="ts">
interface Props {
  short: boolean
}

defineProps<Props>()
</script>

<template>
  <UButton
    aria-label="Add section"
    icon="i-lucide-plus"
    size="xl"
    color="neutral"
    class="ml-auto h-12 shrink-0 rounded-2xl bg-game px-4 text-base font-semibold text-bg hover:bg-game/90"
  >
    {{ short ? 'Add' : 'Add section' }}
  </UButton>
</template>

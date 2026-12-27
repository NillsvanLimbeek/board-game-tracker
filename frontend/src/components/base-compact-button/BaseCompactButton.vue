<script setup lang="ts">
interface Props {
  color: 'game' | 'stamp' | 'yours'
}

defineProps<Props>()
</script>

<template>
  <UButton
    size="xl"
    color="neutral"
    class="h-12 shrink-0 rounded-2xl px-5 text-base font-semibold text-bg"
    :class="{
      'bg-game hover:bg-game/90': color === 'game',
      'bg-stamp hover:bg-stamp/90': color === 'stamp',
      'bg-yours hover:bg-house': color === 'yours',
    }"
  />
</template>

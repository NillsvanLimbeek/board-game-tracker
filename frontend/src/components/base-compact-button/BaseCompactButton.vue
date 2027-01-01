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
      'bg-game hover:bg-game/90 active:bg-game/90 disabled:bg-game aria-disabled:bg-game': color === 'game',
      'bg-stamp hover:bg-stamp/90 active:bg-stamp/90 disabled:bg-stamp aria-disabled:bg-stamp': color === 'stamp',
      'bg-yours hover:bg-house active:bg-house disabled:bg-yours aria-disabled:bg-yours': color === 'yours',
    }"
  >
    <slot />
  </UButton>
</template>

<!-- Shown on a Game's page when the Games couldn't be loaded. -->
<script setup lang="ts">
const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <BaseGameMessage
    role="alert"
    title="Couldn't load this Game"
  >
    <UButton
      label="Try again"
      size="xl"
      color="neutral"
      class="rounded-2xl bg-yours px-8 py-4 font-display text-xl text-bg hover:bg-house"
      @click="emit('retry')"
    />
  </BaseGameMessage>
</template>

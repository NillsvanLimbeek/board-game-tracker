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
    <BasePrimaryButton
      label="Try again"
      class="px-8"
      @click="emit('retry')"
    />
  </BaseGameMessage>
</template>

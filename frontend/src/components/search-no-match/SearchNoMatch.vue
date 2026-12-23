<script setup lang="ts">
const emit = defineEmits<{
  clear: []
}>()
</script>

<template>
  <BaseNotice icon="i-lucide-search-x">
    <template #title>
      No games match
    </template>
    <BasePrimaryButton
      label="Clear search"
      class="mt-6 px-8"
      @click="emit('clear')"
    />
  </BaseNotice>
</template>

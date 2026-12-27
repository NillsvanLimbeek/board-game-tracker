<script setup lang="ts">
interface Props {
  ghost?: boolean
}

defineProps<Props>()
</script>

<template>
  <UButton
    :size="ghost ? 'xl' : 'md'"
    color="neutral"
    :variant="ghost ? 'ghost' : 'soft'"
    class="shrink-0 justify-center hover:bg-card"
    :class="{
      'size-11 rounded-xl text-muted': ghost,
      'size-12 rounded-2xl bg-raised text-text': !ghost,
    }"
  />
</template>

<script setup lang="ts">
interface Props {
  ghost?: boolean
  danger?: boolean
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
      'size-11 rounded-xl': ghost,
      'size-12 rounded-2xl bg-raised': !ghost,
      'text-stamp': danger,
      'text-muted': ghost && !danger,
      'text-text': !ghost && !danger,
    }"
  />
</template>

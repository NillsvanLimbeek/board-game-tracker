<script setup lang="ts">
interface Props {
  name: string
}

defineProps<Props>()
</script>

<template>
  <UButton
    :aria-label="`Quick actions for ${name}`"
    aria-haspopup="dialog"
    icon="i-lucide-ellipsis"
    color="neutral"
    variant="ghost"
    class="size-11 shrink-0 justify-center rounded-xl text-muted hover:bg-raised"
    :ui="{ leadingIcon: 'size-6' }"
  />
</template>

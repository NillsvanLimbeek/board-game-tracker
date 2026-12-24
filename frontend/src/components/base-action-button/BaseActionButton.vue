<script setup lang="ts">
interface Props {
  icon: string
}

defineProps<Props>()
</script>

<template>
  <UButton
    block
    :icon="icon"
    size="xl"
    color="neutral"
    variant="soft"
    class="justify-start gap-4 rounded-2xl bg-raised px-5 py-4 text-lg font-semibold text-text hover:bg-card"
    :ui="{ leadingIcon: 'text-muted' }"
  >
    <slot />
  </UButton>
</template>

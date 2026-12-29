<script setup lang="ts">
interface Props {
  icon: string
}

defineProps<Props>()
</script>

<template>
  <p class="flex items-start gap-2 text-sm">
    <UIcon
      :name="icon"
      class="mt-0.5 size-4 shrink-0"
    />
    <span class="min-w-0 wrap-break-word"><slot /></span>
  </p>
</template>

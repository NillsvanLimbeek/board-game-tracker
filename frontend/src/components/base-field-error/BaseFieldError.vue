<script setup lang="ts">
interface Props {
  message: string
}

defineProps<Props>()
</script>

<template>
  <span class="flex items-center gap-2">
    <UIcon
      name="i-lucide-circle-alert"
      class="size-5 shrink-0"
    />
    {{ message }}
  </span>
</template>

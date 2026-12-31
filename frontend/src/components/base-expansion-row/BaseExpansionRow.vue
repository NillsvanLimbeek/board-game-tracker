<script setup lang="ts">
interface Props {
  name: string
  description?: string
}

defineProps<Props>()
</script>

<template>
  <li class="flex min-h-15 items-center gap-3 rounded-2xl bg-card pr-3 pl-5">
    <span class="min-w-0 flex-1 py-3 wrap-break-word">
      <span
        data-testid="expansion-name"
        class="block font-medium"
      >{{ name }}</span>
      <span
        v-if="description"
        data-testid="expansion-description"
        class="block text-sm text-muted"
      >{{ description }}</span>
    </span>
    <slot />
  </li>
</template>

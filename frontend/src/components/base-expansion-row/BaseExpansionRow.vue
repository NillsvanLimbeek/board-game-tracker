<script setup lang="ts">
interface Props {
  name: string
}

defineProps<Props>()

defineSlots<{
  default: () => unknown
  below?: () => unknown
}>()
</script>

<template>
  <li class="rounded-2xl bg-card pr-3 pl-5">
    <div class="flex min-h-15 items-center gap-3">
      <span
        data-testid="expansion-name"
        class="min-w-0 flex-1 py-3 font-medium wrap-break-word"
      >{{ name }}</span>
      <slot />
    </div>
    <slot name="below" />
  </li>
</template>

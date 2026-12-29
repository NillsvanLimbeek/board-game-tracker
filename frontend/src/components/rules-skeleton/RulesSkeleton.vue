<script setup lang="ts">
interface Props {
  label: string
}

defineProps<Props>()
</script>

<template>
  <div
    aria-busy="true"
    class="px-5 pt-6 *:rounded-2xl *:bg-card"
  >
    <span class="sr-only">{{ label }}</span>
    <div class="size-12" />
    <div class="mt-8 h-11 w-3/5" />
    <div class="mt-2 h-6 w-28" />
    <div class="mt-5 h-12" />
    <div class="mt-9 h-8 w-28" />
    <div class="mt-3 h-24" />
  </div>
</template>

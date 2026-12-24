<script setup lang="ts">
interface Props {
  heading: string
}

defineProps<Props>()
</script>

<template>
  <span class="rounded-lg bg-text/10 px-3 py-1 text-sm font-semibold">{{ heading }}</span>
</template>

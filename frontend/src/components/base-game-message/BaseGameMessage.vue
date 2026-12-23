<script setup lang="ts">
interface Props {
  title: string
}

defineProps<Props>()
</script>

<template>
  <div class="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 py-12 text-center">
    <h1 class="section mb-2">
      {{ title }}
    </h1>
    <slot />
    <UButton
      to="/"
      size="xl"
      color="neutral"
      variant="ghost"
      class="rounded-2xl px-6 py-4 font-semibold text-text hover:bg-card"
    >
      <span>Back to the <span class="capitalize">library</span></span>
    </UButton>
  </div>
</template>

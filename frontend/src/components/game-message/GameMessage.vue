<script setup lang="ts">
import { libraryPath } from '@/lib/utils/page-paths'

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
    <BaseGhostButton
      :to="libraryPath()"
      class="px-6 py-4"
    >
      <span>Back to the <span class="capitalize">library</span></span>
    </BaseGhostButton>
  </div>
</template>

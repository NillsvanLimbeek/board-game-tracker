<script setup lang="ts">
import { libraryPath } from '@/lib/utils/page-paths'
</script>

<template>
  <nav
    aria-label="Main"
    data-bottom-bar
    class="fixed inset-x-0 bottom-0 border-t border-raised bg-sheet px-5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
  >
    <RouterLink
      :to="libraryPath()"
      class="flex w-20 flex-col items-center gap-1 rounded-xl py-2 text-muted aria-[current=page]:bg-card aria-[current=page]:text-text"
    >
      <UIcon
        name="i-lucide-library"
        class="size-6 text-yours"
      />
      <span class="text-sm font-semibold capitalize">library</span>
    </RouterLink>
    <slot />
  </nav>
</template>

<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useScrollRestoration } from '@/composables/use-scroll-restoration'

useScrollRestoration(useTemplateRef<HTMLElement>('content'))
</script>

<template>
  <!--
    The app is designed for a phone. On wider screens everything renders in a
    centred phone-width column; this is the only place that width is set.

    - transform-gpu makes the column the containing block for position: fixed,
      so bottom bars and full-screen overlays stay inside it.
    - Overlays (modals, slideovers, toasts) teleport into the column, not <body>.
    - The page scrolls inside [data-app-content], so fixed elements stay put.
      The window never scrolls; useScrollRestoration handles scroll on navigation.
    - Size things relative to the column (%, container), not the window: vw units
      and sm:/md: breakpoints still follow the window, even inside the column.
  -->
  <UApp portal="[data-app-column]">
    <div
      data-app-column
      class="relative mx-auto h-dvh max-w-md transform-gpu overflow-hidden bg-bg"
    >
      <div
        ref="content"
        data-app-content
        class="h-full overflow-y-auto overscroll-contain"
      >
        <RouterView />
      </div>
    </div>
  </UApp>
</template>

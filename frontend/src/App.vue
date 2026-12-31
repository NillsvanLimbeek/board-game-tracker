<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useScrollRestoration } from '@/composables/use-scroll-restoration'

// ADR 0009
useScrollRestoration(useTemplateRef<HTMLElement>('content'))
</script>

<template>
  <!-- Every toast is an error so far. -->
  <UTheme :props="{ toast: { color: 'error', icon: 'i-lucide-circle-alert' } }">
    <UApp
      portal="[data-app-column]"
      :toaster="{ portal: '[data-app-toasts]', position: 'bottom-center', duration: 8000, progress: false }"
    >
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
        <!-- An open sheet hides everything from screen readers except what has `aria-live`. The toasts announce themselves. -->
        <div
          data-app-toasts
          aria-live="off"
        />
      </div>
    </UApp>
  </UTheme>
</template>

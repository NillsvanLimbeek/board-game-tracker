<!--
  The app's bottom navigation. Fixed to the bottom of the app column (see App.vue),
  so pages that show it need bottom padding to keep their last item clear of it.
-->
<template>
  <nav
    aria-label="Main"
    class="fixed inset-x-0 bottom-0 border-t border-raised bg-sheet px-5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
  >
    <RouterLink
      to="/"
      class="flex w-20 flex-col items-center gap-1 rounded-xl py-2 text-muted aria-[current=page]:bg-card aria-[current=page]:text-text"
    >
      <UIcon
        name="i-lucide-library"
        class="size-6 text-yours"
      />
      <span class="text-sm font-semibold capitalize">library</span>
    </RouterLink>
  </nav>
</template>

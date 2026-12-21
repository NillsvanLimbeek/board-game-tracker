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
      <!-- Books on a shelf -->
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        class="size-6 text-yours"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect
          x="3"
          y="4"
          width="4"
          height="16"
          rx="1"
        />
        <rect
          x="9"
          y="4"
          width="4"
          height="16"
          rx="1"
        />
        <path d="m15.5 5.5 3.9-1 3 14.5-3.9 1z" />
      </svg>
      <span class="text-sm font-semibold capitalize">library</span>
    </RouterLink>
  </nav>
</template>

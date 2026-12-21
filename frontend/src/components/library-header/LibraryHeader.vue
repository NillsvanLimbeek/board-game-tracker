<script setup lang="ts">
defineProps<{
  /** The number of Games in the Library; undefined while it loads or when loading fails. */
  gameCount?: number
}>()
</script>

<template>
  <header class="mb-6 flex items-start justify-between gap-4">
    <div class="min-w-0">
      <h1 class="display">
        <span class="after:text-yours after:content-['.']">Library</span>
      </h1>
      <p v-if="gameCount !== undefined" data-testid="library-count" class="text-muted">
        {{ gameCount }} {{ gameCount === 1 ? 'game' : 'games' }}
      </p>
    </div>
    <!--
      Shown while loading and on error too; an empty Library has its own invitation instead.
      Adding Games comes in a later ticket; until then the button does nothing.
    -->
    <UButton
      v-if="gameCount !== 0"
      aria-label="Add a game"
      size="lg"
      color="neutral"
      variant="outline"
      class="shrink-0 gap-2 rounded-2xl bg-card px-4 py-3 font-semibold text-text ring-2 ring-yours hover:bg-raised"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" class="size-5 text-yours" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
      Add
    </UButton>
  </header>
</template>

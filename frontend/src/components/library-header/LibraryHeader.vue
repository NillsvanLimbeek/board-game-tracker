<script setup lang="ts">
import { computed } from 'vue'
import { newGamePath } from '@/lib/utils/page-paths'

interface Props {
  gameCount?: number
}

const props = defineProps<Props>()

const libraryIsEmpty = computed(() => props.gameCount === 0)
</script>

<template>
  <header class="mb-6 flex items-start justify-between gap-4">
    <div class="min-w-0">
      <h1 class="display">
        <span class="capitalize after:text-yours after:content-['.']">library</span>
      </h1>
      <p class="min-h-lh text-muted">
        <span
          v-if="gameCount !== undefined"
          data-testid="library-count"
        >{{ gameCount }} {{ gameCount === 1 ? 'game' : 'games' }}</span>
      </p>
    </div>
    <UButton
      v-if="!libraryIsEmpty"
      :to="newGamePath()"
      aria-label="Add a game"
      icon="i-lucide-plus"
      size="lg"
      color="neutral"
      variant="outline"
      class="shrink-0 gap-2 rounded-2xl bg-card px-4 py-3 font-semibold text-text ring-2 ring-yours hover:bg-raised"
      :ui="{ leadingIcon: 'text-yours' }"
    >
      Add
    </UButton>
  </header>
</template>

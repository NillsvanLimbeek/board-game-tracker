<script setup lang="ts">
import { newGamePath } from '@/lib/utils/page-paths'
</script>

<template>
  <BaseNotice
    data-testid="library-empty"
    icon="i-lucide-package-open"
  >
    <template #title>
      Your <span class="capitalize">library</span> is empty
    </template>
    <p class="mt-3 max-w-72 text-muted">
      Add tonight's game. A name is all it takes to start.
    </p>
    <BasePrimaryButton
      label="Add a game"
      :to="newGamePath()"
      icon="i-lucide-plus"
      class="mt-8 gap-3 px-8 shadow-[0_8px_32px_-4px] shadow-yours/40"
    />
  </BaseNotice>
</template>

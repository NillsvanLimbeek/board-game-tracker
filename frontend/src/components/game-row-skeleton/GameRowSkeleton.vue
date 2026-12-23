<script setup lang="ts">
interface Props {
  nameLength: 'short' | 'medium' | 'long'
}

defineProps<Props>()
</script>

<template>
  <div
    data-testid="game-row-skeleton"
    aria-hidden="true"
    class="flex items-center gap-4 rounded-2xl bg-card p-3"
  >
    <div class="size-16 shrink-0 rounded-xl bg-raised" />
    <div class="min-w-0 flex-1">
      <div
        class="flex flex-col gap-2 *:rounded-full *:bg-raised"
        :class="{
          'w-2/5': nameLength === 'short',
          'w-11/20': nameLength === 'medium',
          'w-7/10': nameLength === 'long',
        }"
      >
        <div class="h-3.5" />
        <div class="h-2.5 w-2/3" />
      </div>
    </div>
  </div>
</template>

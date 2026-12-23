<script setup lang="ts">
interface Props {
  label: string
  /** `status` is solid, for what the app says about the Game; `tag` is muted, for a Tag. */
  kind: 'status' | 'tag'
}

defineProps<Props>()
</script>

<template>
  <span
    data-testid="banner-pill"
    class="label max-w-full rounded-md px-2 py-1 wrap-break-word"
    :class="{
      'bg-game text-bg': kind === 'status',
      'bg-text/15 text-text': kind === 'tag',
    }"
  >{{ label }}</span>
</template>

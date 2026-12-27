<script setup lang="ts">
interface Props {
  name: string
}

defineProps<Props>()
</script>

<template>
  <BaseIconButton
    ghost
    :aria-label="`Quick actions for ${name}`"
    aria-haspopup="dialog"
    icon="i-lucide-ellipsis"
    class="hover:bg-raised"
  />
</template>

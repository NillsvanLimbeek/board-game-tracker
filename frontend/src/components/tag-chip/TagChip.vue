<!-- One chip in the row that filters the Library: a Tag, or "All". -->
<script setup lang="ts">
interface Props {
  label: string
  /** The number of Games carrying the Tag; left out for "All". */
  gameCount?: number
  /** The Library is filtered by this chip. */
  active: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  select: []
}>()
</script>

<template>
  <UButton
    :aria-pressed="active"
    color="neutral"
    class="shrink-0 gap-2 rounded-2xl px-4 py-3 text-base font-semibold whitespace-nowrap"
    :class="{
      'bg-text text-bg hover:bg-text': active,
      'bg-card text-text hover:bg-raised': !active,
    }"
    @click="emit('select')"
  >
    {{ label }}
    <span
      v-if="gameCount !== undefined"
      class="text-sm"
      :class="{
        'text-bg/70': active,
        'text-muted': !active,
      }"
    >{{ gameCount }}</span>
  </UButton>
</template>

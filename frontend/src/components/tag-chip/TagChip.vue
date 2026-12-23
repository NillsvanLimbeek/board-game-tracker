<script setup lang="ts">
interface Props {
  label: string
  gameCount?: number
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

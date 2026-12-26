<script setup lang="ts">
interface Props {
  gameName: string
  title: string
  saving: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  cancel: []
}>()
</script>

<template>
  <header class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-raised px-5 pt-6 pb-3">
    <UButton
      size="xl"
      color="neutral"
      variant="ghost"
      :disabled="saving"
      class="-ml-3 rounded-2xl px-3 text-base font-semibold text-text hover:bg-card"
      @click="emit('cancel')"
    >
      Cancel
    </UButton>
    <div class="text-center">
      <p class="truncate text-sm text-muted">
        {{ gameName }}
      </p>
      <h1 class="truncate font-display text-xl leading-tight">
        {{ title }}
      </h1>
    </div>
    <UButton
      type="submit"
      size="xl"
      color="neutral"
      :disabled="saving"
      class="h-12 rounded-2xl bg-yours px-5 text-base font-semibold text-bg hover:bg-house"
    >
      Save
    </UButton>
  </header>
</template>

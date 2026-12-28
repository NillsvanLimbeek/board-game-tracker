<script setup lang="ts">
interface Props {
  overline: string
  title: string
  submitLabel: string
  saving: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  cancel: []
}>()
</script>

<template>
  <header class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-raised px-5 pt-6 pb-3">
    <BaseGhostButton
      :disabled="saving"
      class="-ml-3"
      @click="emit('cancel')"
    >
      Cancel
    </BaseGhostButton>
    <div class="text-center">
      <p class="truncate text-sm text-muted">
        {{ overline }}
      </p>
      <h1 class="truncate font-display text-xl leading-tight">
        {{ title }}
      </h1>
    </div>
    <BaseCompactButton
      type="submit"
      :label="submitLabel"
      color="yours"
      :disabled="saving"
    />
  </header>
</template>

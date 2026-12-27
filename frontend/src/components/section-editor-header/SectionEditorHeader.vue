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
    <BaseGhostButton
      :disabled="saving"
      class="-ml-3"
      @click="emit('cancel')"
    >
      Cancel
    </BaseGhostButton>
    <div class="text-center">
      <p class="truncate text-sm text-muted">
        {{ gameName }}
      </p>
      <h1 class="truncate font-display text-xl leading-tight">
        {{ title }}
      </h1>
    </div>
    <BaseCompactButton
      type="submit"
      label="Save"
      color="yours"
      :disabled="saving"
    />
  </header>
</template>

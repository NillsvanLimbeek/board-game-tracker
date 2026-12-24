<script setup lang="ts">
// ADR 0010
interface Props {
  name: string
  confirmLabel: string
  failedMessage: string
  deleting: boolean
  failed: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="mb-1 text-center">
      <p
        aria-hidden="true"
        class="section wrap-break-word"
      >
        Delete {{ name }}?
      </p>
      <p
        v-if="failed"
        role="alert"
        class="mt-1 text-stamp"
      >
        <span class="text-sm">{{ failedMessage }}</span>
      </p>
      <p
        v-else
        aria-hidden="true"
        class="mt-1 text-muted"
      >
        This can't be undone.
      </p>
    </div>
    <UButton
      block
      size="xl"
      color="neutral"
      :loading="deleting"
      :aria-busy="deleting"
      class="justify-center gap-3 rounded-2xl bg-stamp py-4 text-lg font-semibold text-bg hover:bg-stamp/90 disabled:bg-stamp"
      :ui="{ leadingIcon: 'size-5' }"
      @click="emit('confirm')"
    >
      {{ confirmLabel }}
    </UButton>
    <UButton
      block
      size="xl"
      color="neutral"
      variant="soft"
      :disabled="deleting"
      class="justify-center rounded-2xl bg-raised py-4 text-lg font-semibold text-text hover:bg-card"
      @click="emit('cancel')"
    >
      Cancel
    </UButton>
  </div>
</template>

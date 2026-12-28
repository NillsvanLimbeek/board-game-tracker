<script setup lang="ts">
// ADR 0010
interface Props {
  name: string
  description: string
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
        {{ description }}
      </p>
    </div>
    <BaseActionButton
      kind="solid-danger"
      :loading="deleting"
      :aria-busy="deleting"
      class="justify-center gap-3"
      :ui="{ leadingIcon: 'size-5' }"
      @click="emit('confirm')"
    >
      {{ confirmLabel }}
    </BaseActionButton>
    <BaseActionButton
      :disabled="deleting"
      class="justify-center"
      @click="emit('cancel')"
    >
      Cancel
    </BaseActionButton>
  </div>
</template>

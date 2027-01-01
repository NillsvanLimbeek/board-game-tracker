<script setup lang="ts">
interface Props {
  open: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  stay: []
  discard: []
}>()

defineSlots<{
  default: () => unknown
}>()
</script>

<template>
  <BaseSheet
    :open="open"
    title="Leave without saving?"
    @close="emit('stay')"
  >
    <template #description>
      <slot />
    </template>
    <div class="flex flex-col gap-3">
      <div
        aria-hidden="true"
        class="mb-2"
      >
        <p class="section">
          Leave without saving?
        </p>
        <p class="mt-1 wrap-break-word text-muted">
          <slot />
        </p>
      </div>
      <BasePrimaryButton
        block
        label="Keep editing"
        class="justify-center"
        @click="emit('stay')"
      />
      <BaseActionButton
        kind="danger"
        class="justify-center"
        @click="emit('discard')"
      >
        Discard changes
      </BaseActionButton>
    </div>
  </BaseSheet>
</template>

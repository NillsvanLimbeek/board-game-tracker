<script setup lang="ts">
interface Props {
  open: boolean
  description: string
}

defineProps<Props>()

const emit = defineEmits<{
  stay: []
  discard: []
}>()
</script>

<template>
  <BaseSheet
    :open="open"
    title="Leave without saving?"
    :description="description"
    @close="emit('stay')"
  >
    <div class="flex flex-col gap-3">
      <div
        aria-hidden="true"
        class="mb-2"
      >
        <p class="section">
          Leave without saving?
        </p>
        <p class="mt-1 wrap-break-word text-muted">
          <slot>
            {{ description }}
          </slot>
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

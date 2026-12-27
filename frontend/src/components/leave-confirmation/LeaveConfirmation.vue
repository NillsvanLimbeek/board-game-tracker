<script setup lang="ts">
interface Props {
  open: boolean
  heading: string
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
    :description="`Your changes to ${heading || 'this section'} will be lost.`"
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
          Your changes to
          <strong
            v-if="heading"
            class="font-semibold text-text"
          >{{ heading }}</strong>
          <template v-else>
            this section
          </template>
          will be lost.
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

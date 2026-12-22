<!-- The answers to "Delete <name>?" in the quick actions sheet, whose title asks the question. -->
<script setup lang="ts">
defineProps<{
  /** The Game is being deleted: neither button works until that settles. */
  deleting: boolean
  /** The last attempt failed. */
  failed: boolean
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <div class="flex flex-col gap-3">
    <p
      v-if="failed"
      role="alert"
      class="text-center text-stamp"
    >
      Couldn't delete the Game. Try again.
    </p>
    <UButton
      block
      size="xl"
      color="neutral"
      :loading="deleting"
      :aria-busy="deleting"
      class="justify-center gap-3 rounded-2xl bg-stamp py-4 text-lg font-semibold text-bg hover:bg-stamp/90 disabled:bg-stamp"
      @click="emit('confirm')"
    >
      <!-- Always filled, so the button doesn't fetch its default loading icon. -->
      <template #leading>
        <svg
          v-if="deleting"
          aria-hidden="true"
          viewBox="0 0 24 24"
          class="size-5 animate-spin"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
        >
          <path d="M12 3a9 9 0 1 0 9 9" />
        </svg>
      </template>
      Delete game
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

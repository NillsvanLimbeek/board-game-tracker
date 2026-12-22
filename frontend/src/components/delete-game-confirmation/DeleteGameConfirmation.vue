<!-- Asks whether to delete a Game, in the quick actions sheet. -->
<script setup lang="ts">
interface Props {
  /** The Game's name. */
  name: string
  /** The Game is being deleted: neither button works until that settles. */
  deleting: boolean
  /** The last attempt failed. */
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
    <!-- The sheet's own title and description already say this to screen readers. -->
    <div class="mb-1 text-center">
      <p
        aria-hidden="true"
        class="section wrap-break-word"
      >
        Delete {{ name }}?
      </p>
      <!-- The error takes the place of the warning, so the sheet keeps its height. Its text is
        smaller to fit one line on a narrow phone, inside a line of the same height. -->
      <p
        v-if="failed"
        role="alert"
        class="mt-1 text-stamp"
      >
        <span class="text-sm">Couldn't delete the Game. Try again.</span>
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

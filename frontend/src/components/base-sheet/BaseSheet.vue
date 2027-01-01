<script setup lang="ts">
interface Props {
  open: boolean
  title: string
  description?: string
  dismissible?: boolean
}

const { dismissible = true } = defineProps<Props>()

const emit = defineEmits<{
  close: []
  closeAutoFocus: [event: Event]
}>()

/**
 * UDrawer leaves the focus on the button behind the sheet. The sheet is still below the screen
 * at this point, so scrolling to it would shift the whole app column.
 */
function focusSheet(event: Event): void {
  (event.target as HTMLElement).focus({ preventScroll: true })
}
</script>

<template>
  <UDrawer
    :open="open"
    :dismissible="dismissible"
    :title="title"
    :description="description"
    :content="{
      onOpenAutoFocus: focusSheet,
      onCloseAutoFocus: (event: Event) => emit('closeAutoFocus', event),
    }"
    :ui="{
      overlay: 'bg-bg/80',
      content: 'rounded-t-3xl bg-sheet ring-0 [--initial-transform:calc(100%+10rem)]',
      handle: ['!bg-text/25', !dismissible && 'pointer-events-none'],
      container: 'overflow-visible px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]',
      header: 'sr-only',
    }"
    @update:open="(isOpen: boolean) => !isOpen && emit('close')"
  >
    <template
      v-if="$slots.description"
      #description
    >
      <slot name="description" />
    </template>
    <template
      v-if="$slots.default"
      #body
    >
      <slot />
    </template>
  </UDrawer>
</template>

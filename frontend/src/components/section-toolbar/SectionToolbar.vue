<script setup lang="ts">
import type { EditorToolbarItem, EditorToolbarProps } from '@nuxt/ui'

interface Props {
  editor: EditorToolbarProps['editor']
  keyboardOpen: boolean
}

defineProps<Props>()

const items: EditorToolbarItem[][] = [
  [
    {
      'kind': 'mark',
      'mark': 'bold',
      'icon': 'i-lucide-bold',
      'aria-label': 'Bold',
    },
    {
      'kind': 'mark',
      'mark': 'italic',
      'icon': 'i-lucide-italic',
      'aria-label': 'Italic',
    },
  ],
  [
    { 'kind': 'bulletList', 'icon': 'i-lucide-list', 'aria-label': 'Bulleted list' },
    { 'kind': 'orderedList', 'icon': 'i-lucide-list-ordered', 'aria-label': 'Numbered list' },
  ],
]

// Losing the focus would close the keyboard.
function keepFocusOnText(event: MouseEvent): void {
  event.preventDefault()
}

function hideKeyboard(): void {
  if (document.activeElement instanceof HTMLElement)
    document.activeElement.blur()
}
</script>

<template>
  <div
    class="flex items-center rounded-3xl bg-raised p-2 shadow-lg"
    @mousedown="keepFocusOnText"
  >
    <UEditorToolbar
      :editor="editor"
      :items="items"
      size="xl"
      active-color="neutral"
      aria-label="Formatting"
      :ui="{
        base: 'flex-1 gap-2',
        group: 'gap-2 *:size-11 *:justify-center *:rounded-xl *:text-text *:aria-pressed:bg-yours *:aria-pressed:text-bg',
        separator: 'mx-1 h-6 self-center w-px bg-text/20',
      }"
    />
    <UButton
      v-if="keyboardOpen"
      aria-label="Hide keyboard"
      icon="i-lucide-chevron-down"
      size="xl"
      color="neutral"
      variant="ghost"
      class="size-11 justify-center rounded-xl text-muted"
      @click="hideKeyboard"
    />
    <p
      v-else
      aria-hidden="true"
      class="pr-3 text-sm text-muted/80"
    >
      Bold · italic · lists
    </p>
  </div>
</template>

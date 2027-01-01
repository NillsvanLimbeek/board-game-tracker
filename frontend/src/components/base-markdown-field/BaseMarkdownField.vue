<script setup lang="ts">
import type { CoveredEdges } from '@/lib/types/scroll'
import { useToast } from '@nuxt/ui/composables'
import { Bold } from '@tiptap/extension-bold'
import { Italic } from '@tiptap/extension-italic'
import { BulletList, ListItem, ListKeymap, OrderedList } from '@tiptap/extension-list'
import { computed, h, useId, useTemplateRef, watch } from 'vue'
import { MARKDOWN_TEXT_CLASSES, MAX_LIST_LEVELS, MUTED_ITALICS_CLASS } from '@/lib/constants/markdown'
import { listLevels } from '@/lib/utils/list-levels'
import { renderEditorHtml, toMarkdown } from '@/lib/utils/markdown'

interface Props {
  label: string
  labelHidden?: boolean
  placeholder: string
  fieldClass: string
  autofocus?: boolean
  error?: string
  coveredEdges: CoveredEdges
}

defineProps<Props>()

const markdown = defineModel<string>({ required: true })

const id = useId()

const { add: addToast } = useToast()

const ListItemWithMaxLevels = ListItem.extend({
  dispatchTransaction({ transaction, next }) {
    // Undo and newer data can bring back a saved list that was already deeper. `history$` is ProseMirror's own key for undo and redo.
    const bringsBackText = transaction.getMeta('history$') || transaction.getMeta('addToHistory') === false
    const levels = listLevels(transaction.doc)
    if (bringsBackText || levels <= MAX_LIST_LEVELS || levels <= listLevels(transaction.before)) {
      next(transaction)
      return
    }

    // Without a word, text that was cut to move it would seem to be gone.
    if (transaction.getMeta('paste')) {
      addToast({
        // The toast's own live region is `aria-hidden`, so screen readers skip it.
        title: () => h('span', { role: 'alert' }, `Couldn't paste. Lists can be ${MAX_LIST_LEVELS} levels deep at most.`),
      })
    }
  },
})

// ADR 0013
const extensions = [
  Bold,
  Italic,
  BulletList,
  OrderedList,
  ListItemWithMaxLevels,
  ListKeymap,
]
// Those of Bold and Italic would take the asterisks out of "2 * 3 * 4".
const extensionsWithTypingShortcuts = [
  BulletList,
  OrderedList,
]
const initialHtml = renderEditorHtml(markdown.value)

const field = useTemplateRef('field')

watch(markdown, (newMarkdown) => {
  const editor = field.value?.editor
  if (!editor || newMarkdown === toMarkdown(editor.getHTML()))
    return

  editor.chain()
    // Undo would otherwise bring back the text from before it changed elsewhere. It also lifts the limit on list levels.
    .setMeta('addToHistory', false)
    // An update would rewrite the Markdown, which would then count as typed.
    .setContent(renderEditorHtml(newMarkdown), { emitUpdate: false })
    .setTextSelection(editor.state.selection.from)
    .run()
})

defineExpose({
  editor: computed(() => field.value?.editor),
  focus: () => field.value?.editor?.commands.focus(),
  scrollToCaret: () => field.value?.editor?.commands.scrollIntoView(),
})
</script>

<template>
  <div>
    <p
      :id="`${id}-label`"
      class="label mb-1 text-muted"
      :class="{ 'sr-only': labelHidden }"
    >
      {{ label }}
    </p>
    <!-- The editor doesn't follow later changes to its classes, so the error's ring comes from here. -->
    <UEditor
      ref="field"
      :model-value="initialHtml"
      content-type="html"
      :starter-kit="false"
      :image="false"
      :mention="false"
      :extensions="extensions"
      :enable-input-rules="extensionsWithTypingShortcuts"
      :enable-paste-rules="false"
      :autofocus="autofocus"
      :placeholder="{ placeholder, mode: 'firstLine' }"
      :editor-props="{
        attributes: {
          'role': 'textbox',
          'aria-multiline': 'true',
          'aria-labelledby': `${id}-label`,
          'aria-describedby': `${id}-error`,
          'autocapitalize': 'sentences',
          'autocorrect': 'on',
        },
        scrollThreshold: coveredEdges,
        scrollMargin: coveredEdges,
      }"
      :class="{ '**:[[role=textbox]]:ring-error': error }"
      :ui="{
        base: [
          'rounded-2xl bg-card p-4 ring-2 ring-transparent focus:ring-yours sm:px-4',
          '*:my-0 [&_p]:leading-[inherit] [&_li]:my-0 [&_li]:ps-0 [&_ul]:marker:text-current [&_ol]:marker:text-current',
          MARKDOWN_TEXT_CLASSES,
          MUTED_ITALICS_CLASS,
          fieldClass,
        ],
      }"
      @update:model-value="markdown = toMarkdown($event)"
    />
    <div
      :id="`${id}-error`"
      class="text-error"
    >
      <BaseFieldError
        v-if="error"
        :message="error"
        class="mt-2"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CoveredEdges } from '@/lib/types/scroll'
import { Bold } from '@tiptap/extension-bold'
import { Italic } from '@tiptap/extension-italic'
import { BulletList, ListItem, ListKeymap, OrderedList } from '@tiptap/extension-list'
import { computed, useTemplateRef } from 'vue'
import { SECTION_EDITOR_ATTRIBUTES, SECTION_TEXT_CLASSES } from '@/lib/constants/condensed-rules'
import { renderMarkdown, toMarkdown } from '@/lib/utils/markdown'

interface Props {
  coveredEdges: CoveredEdges
}

defineProps<Props>()

const markdown = defineModel<string>({ required: true })

// ADR 0013
const extensions = [
  Bold,
  Italic,
  BulletList,
  OrderedList,
  ListItem,
  ListKeymap,
]
const initialHtml = renderMarkdown(markdown.value)

const field = useTemplateRef('field')

defineExpose({
  editor: computed(() => field.value?.editor),
  scrollToCaret: () => field.value?.editor?.commands.scrollIntoView(),
})
</script>

<template>
  <div>
    <p
      id="section-text-label"
      class="label mb-1 text-muted"
    >
      Text
    </p>
    <UEditor
      ref="field"
      :model-value="initialHtml"
      content-type="html"
      :starter-kit="false"
      :image="false"
      :mention="false"
      :extensions="extensions"
      :placeholder="{ placeholder: 'Write the rule as you\'d explain it at the table…', mode: 'firstLine' }"
      :editor-props="{
        attributes: SECTION_EDITOR_ATTRIBUTES,
        scrollThreshold: coveredEdges,
        scrollMargin: coveredEdges,
      }"
      :ui="{
        base: [
          'min-h-60 rounded-2xl bg-card p-4 ring-2 ring-transparent focus:ring-yours sm:px-4',
          '*:my-0 [&_p]:leading-[inherit] [&_li]:my-0 [&_li]:ps-0 [&_ul]:marker:text-current [&_ol]:marker:text-current',
          SECTION_TEXT_CLASSES,
        ],
      }"
      @update:model-value="markdown = toMarkdown($event)"
    />
  </div>
</template>

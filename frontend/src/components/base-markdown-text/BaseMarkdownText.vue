<script setup lang="ts">
import { computed } from 'vue'
import { MARKDOWN_TEXT_CLASSES } from '@/lib/constants/markdown'
import { renderMarkdown } from '@/lib/utils/markdown'

interface Props {
  markdown: string
}

const props = defineProps<Props>()

const html = computed(() => renderMarkdown(props.markdown))
</script>

<template>
  <div
    :class="MARKDOWN_TEXT_CLASSES"
    v-html="html"
  />
</template>

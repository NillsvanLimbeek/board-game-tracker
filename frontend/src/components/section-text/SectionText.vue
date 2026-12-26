<script setup lang="ts">
import { computed } from 'vue'
import { SECTION_TEXT_CLASSES } from '@/lib/constants/condensed-rules'
import { renderMarkdown } from '@/lib/utils/markdown'

interface Props {
  markdown: string
}

const props = defineProps<Props>()

const html = computed(() => renderMarkdown(props.markdown))
</script>

<template>
  <div
    data-testid="section-text"
    :class="SECTION_TEXT_CLASSES"
    v-html="html"
  />
</template>

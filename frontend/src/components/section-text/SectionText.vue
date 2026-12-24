<script setup lang="ts">
import { computed } from 'vue'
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
    class="wrap-break-word [&_:is(ul,ol)]:pl-6 [&_em]:text-muted [&_li]:mt-1 [&_ol]:list-decimal [&_strong]:font-bold [&_ul]:list-disc [&>*+*]:mt-3"
    v-html="html"
  />
</template>

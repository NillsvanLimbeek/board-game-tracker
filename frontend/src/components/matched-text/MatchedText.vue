<script setup lang="ts">
import type { TextRange } from '@/lib/types/search'
import { computed } from 'vue'
import { splitByRanges } from '@/lib/utils/search'

interface Props {
  text: string
  matches: readonly TextRange[]
}

const props = defineProps<Props>()

const parts = computed(() => splitByRanges(props.text, props.matches))
</script>

<template>
  <component
    :is="part.matched ? 'mark' : 'span'"
    v-for="(part, index) in parts"
    :key="index"
    :class="{ 'rounded-sm bg-yours text-bg': part.matched }"
  >
    {{ part.text }}
  </component>
</template>

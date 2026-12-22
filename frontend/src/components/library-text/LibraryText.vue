<!--
  Text whose every "library" displays as "Library". The word is written lowercase and
  capitalised with CSS, so copy built from strings (form errors) matches the markup.
-->
<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  text: string
}

const props = defineProps<Props>()

// Splitting on a capture group keeps the matches: odd indexes are "library".
const parts = computed(() => props.text.split(/\b(library)\b/))
</script>

<template>
  <template
    v-for="(part, index) in parts"
    :key="index"
  >
    <span
      v-if="index % 2 === 1"
      class="capitalize"
    >{{ part }}</span>
    <template v-else>
      {{ part }}
    </template>
  </template>
</template>

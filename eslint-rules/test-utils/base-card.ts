interface Sample {
  code: string
  filename: string
}

export function inBaseCard(code: string, extension = 'vue'): Sample {
  return { code, filename: `frontend/src/components/base-card/BaseCard.${extension}` }
}

// Modules of the app itself, since the rule reads what they import in turn.
export function importing(source: string): Sample {
  return inBaseCard(`<script setup lang="ts">import { used } from '${source}'</script>`)
}

export function rendering(template: string): Sample {
  return inBaseCard(`<template>${template}</template>`)
}

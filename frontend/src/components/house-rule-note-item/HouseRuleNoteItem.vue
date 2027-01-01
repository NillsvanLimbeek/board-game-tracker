<script setup lang="ts">
import type { Expansion, HouseRule } from 'contracts'

interface Props {
  houseRule: HouseRule
  expansion?: Expansion
}

defineProps<Props>()
</script>

<template>
  <div data-testid="house-rule">
    <BaseMarkdownText
      data-testid="house-rule-text"
      :markdown="houseRule.text"
    />
    <BasePill
      v-if="expansion"
      kind="expansion-solid"
      :label="expansion.name"
      class="mt-2 block w-fit"
    />
  </div>
</template>

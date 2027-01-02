<script setup lang="ts">
import type { Expansion, HouseRule } from 'contracts'
import { computed } from 'vue'
import { HOUSE_RULE_LOOK_CLASSES } from '@/lib/constants/house-rules'
import { expansionsOffLabel } from '@/lib/utils/expansions'

interface Props {
  houseRule: HouseRule
  editPath: string
  textId: string
  off: boolean
  expansion?: Expansion
  hiddenBy: Expansion[]
}

const props = defineProps<Props>()

const hidden = computed(() => !props.off && props.hiddenBy.length > 0)
</script>

<template>
  <RouterLink
    :to="editPath"
    class="@container flex items-start gap-3 rounded-2xl border-2 p-3.5"
    :class="{
      [`border-transparent ${HOUSE_RULE_LOOK_CLASSES}`]: !off && !hidden,
      'border-dashed border-house/40 text-[color-mix(in_srgb,var(--color-house)_50%,var(--color-muted))]': hidden,
      'border-transparent bg-card text-muted/75': off,
    }"
  >
    <div class="min-w-0 flex-1">
      <BaseMarkdownText
        :id="textId"
        data-testid="house-rule-text"
        :markdown="houseRule.text"
        :class="{ 'line-through': off }"
      />
      <BasePill
        v-if="expansion"
        kind="expansion"
        :label="expansion.name"
        class="mt-3 block w-fit"
      />
      <BaseIconLine
        v-if="hidden"
        icon="i-lucide-eye-off"
        class="mt-2 font-medium"
      >
        Hidden · {{ expansionsOffLabel(hiddenBy) }}
      </BaseIconLine>
      <p
        v-if="off"
        class="mt-3 w-fit rounded-md bg-raised px-2 py-1 text-sm font-medium text-muted"
      >
        Off · not used
      </p>
    </div>
    <!-- On a narrower card, the deepest list items have no room for a short word beside the arrow. -->
    <UIcon
      name="i-lucide-chevron-right"
      class="mt-0.5 hidden size-5 shrink-0 opacity-60 @min-[13.5rem]:block"
    />
  </RouterLink>
</template>

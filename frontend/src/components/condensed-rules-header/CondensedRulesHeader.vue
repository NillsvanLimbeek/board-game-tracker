<script setup lang="ts">
import type { Game } from 'contracts'
import { computed } from 'vue'
import { applyingHouseRuleCountLabel } from '@/lib/utils/house-rules'
import { arrangeSectionsPath, newSectionPath } from '@/lib/utils/page-paths'
import { hasText, visibleSections, visibleSectionsLabel } from '@/lib/utils/sections'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const emit = defineEmits<{
  back: []
}>()

const sectionsLabel = computed(() => {
  if (props.game.sections.length === 0)
    return 'Nothing written yet'
  const emptyCount = visibleSections(props.game).filter(section => !hasText(section)).length
  if (emptyCount > 0)
    return `${visibleSectionsLabel(props.game)} · ${emptyCount} still empty`

  return visibleSectionsLabel(props.game)
})

const subtitle = computed(() => {
  const houseRulesLabel = applyingHouseRuleCountLabel(props.game)
  if (houseRulesLabel)
    return `${sectionsLabel.value} · ${houseRulesLabel}`

  return sectionsLabel.value
})
</script>

<template>
  <BaseRulesHeader
    overline="Condensed rules"
    :title="game.name"
    :subtitle="subtitle"
    @back="emit('back')"
  >
    <template
      v-if="game.sections.length > 0"
      #actions="{ titleIsHidden }"
    >
      <BaseCompactButton
        :to="newSectionPath(game.id)"
        aria-label="Add section"
        icon="i-lucide-plus"
        color="game"
        class="ml-auto"
      >
        <span>
          Add
          <!-- The width at which the full label fits beside the other buttons. -->
          <span
            v-if="!titleIsHidden"
            class="hidden @min-[18.75rem]:inline"
          >section</span>
        </span>
      </BaseCompactButton>
      <BaseIconButton
        :to="arrangeSectionsPath(game.id)"
        aria-label="Arrange sections"
        icon="i-lucide-list-chevrons-up-down"
      />
    </template>
  </BaseRulesHeader>
</template>

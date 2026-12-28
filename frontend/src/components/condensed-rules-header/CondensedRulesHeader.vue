<script setup lang="ts">
import type { Game } from 'contracts'
import { computed, ref, useTemplateRef } from 'vue'
import { useOnScroll } from '@/composables/use-on-scroll'
import { hasText, visibleSections, visibleSectionsLabel } from '@/lib/utils/sections'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const emit = defineEmits<{
  back: []
}>()

const bar = useTemplateRef<HTMLElement>('bar')
const title = useTemplateRef<HTMLElement>('title')
const titleIsHidden = ref(false)

useOnScroll(() => {
  if (bar.value && title.value)
    titleIsHidden.value = title.value.getBoundingClientRect().bottom < bar.value.getBoundingClientRect().bottom
})

const subtitle = computed(() => {
  if (props.game.sections.length === 0)
    return 'Nothing written yet'
  const emptyCount = visibleSections(props.game).filter(section => !hasText(section)).length
  if (emptyCount > 0)
    return `${visibleSectionsLabel(props.game)} · ${emptyCount} still empty`

  return visibleSectionsLabel(props.game)
})
</script>

<template>
  <div
    ref="bar"
    class="sticky top-0 z-10 flex h-rules-bar items-end gap-3 bg-bg px-5 pb-3"
  >
    <BaseIconButton
      aria-label="Back"
      icon="i-lucide-chevron-left"
      @click="emit('back')"
    />
    <p
      data-testid="compact-title"
      aria-hidden="true"
      class="min-w-0 flex-1 truncate font-display text-xl/12 transition-opacity"
      :class="{ 'invisible opacity-0': !titleIsHidden }"
    >
      {{ game.name }}
    </p>
    <BaseCompactButton
      v-if="game.sections.length > 0"
      :to="`/games/${game.id}/condensed-rules/new`"
      aria-label="Add section"
      :label="titleIsHidden ? 'Add' : 'Add section'"
      icon="i-lucide-plus"
      color="game"
      class="ml-auto"
    />
    <BaseIconButton
      v-if="game.sections.length > 0"
      :to="`/games/${game.id}/condensed-rules/arrange`"
      aria-label="Arrange sections"
      icon="i-lucide-list-chevrons-up-down"
    />
  </div>
  <header class="px-5 pt-1 pb-4">
    <p class="label text-muted">
      Condensed rules
    </p>
    <h1
      ref="title"
      class="display wrap-break-word"
    >
      {{ game.name }}
    </h1>
    <p class="text-base text-muted">
      {{ subtitle }}
    </p>
  </header>
</template>

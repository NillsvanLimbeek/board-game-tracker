<script setup lang="ts" generic="Content">
import type { GameQuery } from '@/lib/types/game-query'

interface Props {
  query: GameQuery
  content: Content | undefined
  missingContentTitle?: string
}

const props = defineProps<Props>()

defineSlots<{
  default: (props: { content: NonNullable<Content> }) => unknown
  skeleton: () => unknown
}>()

const { game, mayStillLoad, loadFailed, retry } = props.query
</script>

<template>
  <slot
    v-if="content"
    :content="content"
  />
  <slot
    v-else-if="mayStillLoad"
    name="skeleton"
  />
  <GameLoadError
    v-else-if="loadFailed"
    @retry="retry"
  />
  <BaseGameMessage
    v-else-if="game && missingContentTitle"
    :title="missingContentTitle"
  />
  <GameNotFound v-else />
</template>

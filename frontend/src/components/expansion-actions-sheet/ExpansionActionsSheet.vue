<script setup lang="ts">
import type { Expansion } from 'contracts'
import { useDeleteExpansionMutation } from '@/api/expansions'

interface Props {
  gameId: number
  expansion?: Expansion
}

defineProps<Props>()

const emit = defineEmits<{
  rename: [expansion: Expansion]
  close: []
  closeAutoFocus: [event: Event]
}>()

const { mutateAsync: deleteExpansion } = useDeleteExpansionMutation()
</script>

<template>
  <BaseActionsSheet
    :item="expansion"
    delete-label="Delete expansion"
    delete-failed-message="Couldn't delete the Expansion. Try again."
    :delete-item="({ id }) => deleteExpansion({ gameId, id })"
    @close="emit('close')"
    @close-auto-focus="emit('closeAutoFocus', $event)"
  >
    <template #highlighted="{ item }">
      <HighlightedExpansion :expansion="item" />
    </template>

    <template #actions="{ item }">
      <BaseActionButton
        icon="i-lucide-pencil"
        class="justify-start"
        @click="emit('rename', item)"
      >
        Rename
      </BaseActionButton>
    </template>
  </BaseActionsSheet>
</template>

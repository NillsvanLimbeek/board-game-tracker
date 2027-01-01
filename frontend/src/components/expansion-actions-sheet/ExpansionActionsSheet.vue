<script setup lang="ts">
import type { Expansion, Game } from 'contracts'
import { computed } from 'vue'
import { useDeleteExpansionMutation } from '@/api/expansions'
import { useStayWhileRunning } from '@/composables/use-stay-while-running'
import { deleteExpansionWarning } from '@/lib/utils/delete-warnings'

interface Props {
  game: Game
  expansion?: Expansion
}

const props = defineProps<Props>()

const emit = defineEmits<{
  rename: [expansion: Expansion]
  close: []
  closeAutoFocus: [event: Event]
}>()

const { mutateAsync } = useDeleteExpansionMutation()
const deleteExpansion = useStayWhileRunning((id: number) => mutateAsync({ gameId: props.game.id, id }))

// Part of the item, so the sheet keeps showing it while it slides out after deleting.
const expansionItem = computed(() => {
  if (!props.expansion)
    return undefined

  return {
    ...props.expansion,
    deleteWarning: deleteExpansionWarning(props.game, props.expansion.id),
  }
})
</script>

<template>
  <BaseActionsSheet
    :item="expansionItem"
    delete-label="Delete expansion"
    delete-failed-message="Couldn't delete the Expansion. Try again."
    :delete-item="({ id }) => deleteExpansion(id)"
    @close="emit('close')"
    @close-auto-focus="emit('closeAutoFocus', $event)"
  >
    <template #highlighted="{ item }">
      <BaseHighlight class="border-expansion shadow-expansion/40">
        <span class="min-w-0 truncate px-2 py-1 text-lg font-semibold">{{ item.name }}</span>
      </BaseHighlight>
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

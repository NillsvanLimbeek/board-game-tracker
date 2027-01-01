<script setup lang="ts">
import type { Game } from 'contracts'
import { useRouter } from 'vue-router'
import { useDeleteGameMutation } from '@/api/games'
import { useStayWhileRunning } from '@/composables/use-stay-while-running'
import { editGamePath } from '@/lib/utils/page-paths'
import { tileHighlightClass } from '@/lib/utils/tile-color'

interface Props {
  game?: Game
}

defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const { mutateAsync } = useDeleteGameMutation()
const deleteGame = useStayWhileRunning((id: number) => mutateAsync(id))
const router = useRouter()

/** Replaces the open sheet's history entry, so going back from the edit page finds it closed. */
function editGame(id: number): void {
  router.replace(editGamePath(id))
}
</script>

<template>
  <BaseActionsSheet
    :item="game"
    delete-label="Delete game"
    delete-failed-message="Couldn't delete the Game. Try again."
    :delete-item="({ id }) => deleteGame(id)"
    @close="emit('close')"
  >
    <template #highlighted="{ item }">
      <BaseHighlight
        data-testid="highlighted-game"
        :class="tileHighlightClass(item.id)"
      >
        <GameTile :game="item" />
        <span class="min-w-0 truncate text-lg font-semibold">{{ item.name }}</span>
      </BaseHighlight>
    </template>

    <template #actions="{ item }">
      <BaseActionButton
        icon="i-lucide-pencil"
        class="justify-start"
        @click="editGame(item.id)"
      >
        Edit game
      </BaseActionButton>
    </template>
  </BaseActionsSheet>
</template>

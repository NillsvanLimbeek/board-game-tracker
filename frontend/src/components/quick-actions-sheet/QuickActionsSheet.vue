<script setup lang="ts">
import type { Game } from 'contracts'
import { useRouter } from 'vue-router'
import { useDeleteGameMutation } from '@/api/games'

interface Props {
  game?: Game
}

defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const { mutateAsync: deleteGame } = useDeleteGameMutation()
const router = useRouter()

/** Replaces the open sheet's history entry, so going back from the edit page finds it closed. */
function editGame(id: number): void {
  router.replace(`/games/${id}/edit`)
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
      <HighlightedGame :game="item" />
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

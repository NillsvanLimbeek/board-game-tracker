<script setup lang="ts">
import type { Game, UpdateGameRequest } from 'contracts'
import { useUpdateGameMutation } from '@/api/games'

interface Props {
  game: Game
  games?: Game[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  saved: []
  close: []
}>()

const { mutateAsync: updateGame } = useUpdateGameMutation()

async function saveGame(fields: UpdateGameRequest): Promise<void> {
  await updateGame({ id: props.game.id, fields })
  emit('saved')
}
</script>

<template>
  <BaseGameForm
    :games="games"
    :edited-game="game"
    :save="saveGame"
    save-failed-message="Couldn't save the Game. Try again."
    @close="emit('close')"
  >
    <template #heading>
      <h1 class="display">
        Edit game
      </h1>
    </template>

    <template #submitLabel>
      Save
    </template>
  </BaseGameForm>
</template>

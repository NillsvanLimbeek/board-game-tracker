<script setup lang="ts">
import type { CreateGameRequest, Game } from 'contracts'
import { useCreateGameMutation } from '@/api/games'

interface Props {
  games?: Game[]
}

defineProps<Props>()

const emit = defineEmits<{
  added: [game: Game]
  close: []
}>()

const { mutateAsync: createGame } = useCreateGameMutation()

async function addGame(game: CreateGameRequest): Promise<void> {
  emit('added', await createGame(game))
}
</script>

<template>
  <BaseGameForm
    :games="games"
    :save="addGame"
    save-failed-message="Couldn't add the Game. Try again."
    @close="emit('close')"
  >
    <template #heading>
      <p class="label text-muted uppercase">
        Add a game
      </p>
      <h1 class="display">
        The basics
      </h1>
    </template>

    <template #submitLabel>
      Add to <span class="capitalize">library</span>
    </template>
  </BaseGameForm>
</template>

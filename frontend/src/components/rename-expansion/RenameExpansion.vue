<script setup lang="ts">
import type { Expansion, Game } from 'contracts'
import { useUpdateExpansionMutation } from '@/api/expansions'

interface Props {
  game: Game
  expansion: Expansion
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const { mutateAsync: updateExpansion } = useUpdateExpansionMutation()

async function rename(name: string): Promise<void> {
  await updateExpansion({
    gameId: props.game.id,
    id: props.expansion.id,
    changes: { name },
  })
  emit('close')
}
</script>

<template>
  <li>
    <ExpansionNameForm
      :expansions="game.expansions"
      :renamed-expansion="expansion"
      :save="rename"
      submit-label="Save"
      save-failed-message="Couldn't rename the Expansion. Try again."
      @cancel="emit('close')"
    />
  </li>
</template>

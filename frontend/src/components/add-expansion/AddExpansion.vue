<script setup lang="ts">
import type { Game } from 'contracts'
import { ref } from 'vue'
import { useCreateExpansionMutation } from '@/api/expansions'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const { mutateAsync: createExpansion } = useCreateExpansionMutation()
const naming = ref(false)

async function add(name: string): Promise<void> {
  await createExpansion({ gameId: props.game.id, name })
  naming.value = false
}
</script>

<template>
  <li>
    <ExpansionNameForm
      v-if="naming"
      :expansions="game.expansions"
      :save="add"
      submit-label="Add"
      save-failed-message="Couldn't add the Expansion. Try again."
      @cancel="naming = false"
    />
    <UButton
      v-else
      block
      icon="i-lucide-plus"
      size="xl"
      color="neutral"
      variant="outline"
      class="min-h-15 justify-start gap-3 rounded-2xl bg-transparent px-5 text-body font-medium text-text ring-2 ring-raised hover:bg-card"
      :ui="{ leadingIcon: 'text-muted' }"
      @click="naming = true"
    >
      Add expansion
    </UButton>
  </li>
</template>

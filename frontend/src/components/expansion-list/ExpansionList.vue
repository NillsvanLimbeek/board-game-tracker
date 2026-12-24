<script setup lang="ts">
import type { Expansion, Game } from 'contracts'
import { computed, ref } from 'vue'
import { useQuickActions } from '@/composables/use-quick-actions'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const { item: quickActionsExpansion, open: openQuickActions, close: closeQuickActions } = useQuickActions(computed(() => props.game.expansions))

const renamingIds = ref(new Set<number>())
const chosenToRename = ref<Expansion>()

function chooseToRename(expansion: Expansion): void {
  chosenToRename.value = expansion
  closeQuickActions()
}

/** Shows the rename form only once the sheet has closed: until then, the sheet keeps the focus to itself. */
function startRenaming(event: Event): void {
  if (!chosenToRename.value)
    return
  // The focus goes to the form instead of back to the "⋯" button, which the form replaces.
  event.preventDefault()
  renamingIds.value.add(chosenToRename.value.id)
  chosenToRename.value = undefined
}
</script>

<template>
  <section>
    <h2 class="label mb-3 text-muted">
      Expansions owned
    </h2>
    <ul class="flex flex-col gap-3">
      <BaseExpansionRow name="Base game">
        <span class="pr-2 text-sm text-muted">Always on</span>
      </BaseExpansionRow>
      <ExpansionRow
        v-for="expansion in game.expansions"
        :key="expansion.id"
        :game="game"
        :expansion="expansion"
        :renaming="renamingIds.has(expansion.id)"
        @quick-actions="openQuickActions(expansion)"
        @stop-renaming="renamingIds.delete(expansion.id)"
      />
      <AddExpansion :game="game" />
    </ul>

    <ExpansionActionsSheet
      :game-id="game.id"
      :expansion="quickActionsExpansion"
      @rename="chooseToRename"
      @close="closeQuickActions"
      @close-auto-focus="startRenaming"
    />
  </section>
</template>

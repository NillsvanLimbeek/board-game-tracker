<!-- The bottom sheet with a Game's quick actions, under a highlighted copy of its row. -->
<script setup lang="ts">
import type { Game } from 'shared'
import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useDeleteGameMutation } from '@/api/games'
import { MAX_TAP_MOVEMENT_PX } from '@/lib/constants/quick-actions'

const props = defineProps<{
  /** The Game whose quick actions to show; the sheet is closed while undefined. */
  game?: Game
}>()

const emit = defineEmits<{
  close: []
}>()

const { mutateAsync: deleteGame } = useDeleteGameMutation()
const confirmingDelete = ref(false)
const deleting = ref(false)
const deleteFailed = ref(false)

// Keeps showing the last Game while the sheet slides out.
const shownGame = shallowRef(props.game)
watch(() => props.game, (game) => {
  if (game)
    shownGame.value = game
})

// Start from the actions each time the sheet opens.
watch(() => props.game?.id, (id) => {
  if (id !== undefined)
    showActions()
})

const title = computed(() => {
  const name = shownGame.value?.name
  return confirmingDelete.value
    ? `Delete ${name}?`
    : `Quick actions for ${name}`
})

// Back would close the sheet, which has to wait until the Game is deleted.
onScopeDispose(useRouter().beforeEach(() => !deleting.value))

function showActions(): void {
  confirmingDelete.value = false
  deleteFailed.value = false
}

async function confirmDelete(id: number): Promise<void> {
  deleting.value = true
  deleteFailed.value = false
  try {
    await deleteGame(id)
  }
  catch {
    // If the list lost the Game meanwhile, it's gone after all: nothing left to retry.
    if (props.game) {
      deleteFailed.value = true
      return
    }
  }
  finally {
    deleting.value = false
  }
  emit('close')
}

let pressedAtY = 0
function onPress(event: PointerEvent): void {
  pressedAtY = event.clientY
}

/**
 * Swiping the sheet down by one of its buttons ends in a click on that button: drop it, as
 * well as any click while the sheet slides out. A click from the keyboard has no `detail`.
 */
function ignoreClickAfterSwipe(event: MouseEvent): void {
  const swiped = event.detail > 0 && Math.abs(event.clientY - pressedAtY) > MAX_TAP_MOVEMENT_PX
  if (swiped || !props.game)
    event.stopPropagation()
}

/**
 * Moves the focus into the sheet, which UDrawer leaves on the button behind it. The sheet is
 * still below the screen at that point, so scrolling to it would shift the whole app column.
 */
function focusSheet(event: Event): void {
  (event.target as HTMLElement).focus({ preventScroll: true })
}
</script>

<template>
  <!--
    - The container doesn't clip, so the highlighted Game can sit above the sheet and move along with it.
    - Tapping the handle would close even a sheet that isn't dismissible, so it ignores taps while deleting.
  -->
  <UDrawer
    :open="game !== undefined || deleting"
    :dismissible="!deleting"
    :title="title"
    :description="confirmingDelete ? 'This can\'t be undone.' : undefined"
    :content="{ onOpenAutoFocus: focusSheet }"
    :ui="{
      overlay: 'bg-bg/80',
      content: 'rounded-t-3xl bg-sheet ring-0',
      handle: ['!bg-text/25', deleting && 'pointer-events-none'],
      container: 'overflow-visible px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]',
      header: confirmingDelete ? 'text-center' : 'sr-only',
      title: 'section font-normal wrap-break-word',
      description: 'text-base',
    }"
    @update:open="(open: boolean) => !open && emit('close')"
  >
    <template
      v-if="shownGame"
      #body
    >
      <div
        @pointerdown.capture="onPress"
        @click.capture="ignoreClickAfterSwipe"
      >
        <HighlightedGame
          :game="shownGame"
          class="absolute inset-x-3 bottom-full mb-5"
        />
        <DeleteGameConfirmation
          v-if="confirmingDelete"
          :deleting="deleting"
          :failed="deleteFailed"
          @confirm="confirmDelete(shownGame.id)"
          @cancel="showActions"
        />
        <UButton
          v-else
          block
          size="xl"
          color="neutral"
          variant="outline"
          class="justify-start gap-4 rounded-2xl bg-transparent px-5 py-4 text-lg font-semibold text-stamp ring-2 ring-stamp/30 hover:bg-stamp/10"
          @click="confirmingDelete = true"
        >
          <!-- Bin -->
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            class="size-6"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
          </svg>
          Delete game
        </UButton>
      </div>
    </template>
  </UDrawer>
</template>

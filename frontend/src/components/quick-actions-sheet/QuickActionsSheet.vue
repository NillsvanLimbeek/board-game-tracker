<script setup lang="ts">
import type { Game } from 'contracts'
import { computed, onScopeDispose, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useDeleteGameMutation } from '@/api/games'
import { MAX_TAP_MOVEMENT_PX } from '@/lib/constants/quick-actions'

// ADR 0010
interface Props {
  game?: Game
}

const props = defineProps<Props>()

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
const router = useRouter()
onScopeDispose(router.beforeEach(() => !deleting.value))

// The view that hides may hold the focus: keep it in the sheet.
const views = useTemplateRef('views')
watch(confirmingDelete, () => {
  views.value?.closest<HTMLElement>('[role="dialog"]')?.focus({ preventScroll: true })
}, { flush: 'post' })

function showActions(): void {
  confirmingDelete.value = false
  deleteFailed.value = false
}

/** Takes the open sheet's place in the history, so going back from the edit page finds it closed. */
function editGame(id: number): void {
  router.replace(`/games/${id}/edit`)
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
  <UDrawer
    :open="game !== undefined || deleting"
    :dismissible="!deleting"
    :title="title"
    :description="confirmingDelete && !deleteFailed ? 'This can\'t be undone.' : undefined"
    :content="{ onOpenAutoFocus: focusSheet }"
    :ui="{
      overlay: 'bg-bg/80',
      content: 'rounded-t-3xl bg-sheet ring-0 [--initial-transform:calc(100%+10rem)]',
      handle: ['!bg-text/25', deleting && 'pointer-events-none'],
      container: 'overflow-visible px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]',
      header: 'sr-only',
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
        <div
          ref="views"
          class="grid grid-cols-1 items-start *:[grid-area:1/1]"
        >
          <div
            class="flex flex-col gap-3"
            :class="{ invisible: confirmingDelete }"
          >
            <UButton
              block
              icon="i-lucide-pencil"
              size="xl"
              color="neutral"
              variant="soft"
              class="justify-start gap-4 rounded-2xl bg-raised px-5 py-4 text-lg font-semibold text-text hover:bg-card"
              :ui="{ leadingIcon: 'text-muted' }"
              @click="editGame(shownGame.id)"
            >
              Edit game
            </UButton>
            <UButton
              block
              icon="i-lucide-trash-2"
              size="xl"
              color="neutral"
              variant="outline"
              class="justify-start gap-4 rounded-2xl bg-transparent px-5 py-4 text-lg font-semibold text-stamp ring-2 ring-stamp/30 hover:bg-stamp/10"
              @click="confirmingDelete = true"
            >
              Delete game
            </UButton>
          </div>
          <DeleteGameConfirmation
            :name="shownGame.name"
            :deleting="deleting"
            :failed="deleteFailed"
            :class="{ invisible: !confirmingDelete }"
            @confirm="confirmDelete(shownGame.id)"
            @cancel="showActions"
          />
        </div>
      </div>
    </template>
  </UDrawer>
</template>

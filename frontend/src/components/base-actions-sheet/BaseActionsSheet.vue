<script setup lang="ts" generic="T extends { id: number, name: string }">
import { computed, onScopeDispose, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { MAX_TAP_MOVEMENT_PX } from '@/lib/constants/quick-actions'

// ADR 0010
interface Props {
  item?: T
  deleteLabel: string
  deleteFailedMessage: string
  deleteItem: (item: T) => Promise<unknown>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  closeAutoFocus: [event: Event]
}>()

defineSlots<{
  highlighted: (props: { item: T }) => unknown
  actions: (props: { item: T }) => unknown
}>()

const confirmingDelete = ref(false)
const deleting = ref(false)
const deleteFailed = ref(false)

// Keeps showing the last item while the sheet slides out.
const shownItem = shallowRef(props.item)
watch(() => props.item, (item) => {
  if (item)
    shownItem.value = item
})

// Start from the actions each time the sheet opens.
watch(() => props.item?.id, (id) => {
  if (id !== undefined)
    showActions()
})

const title = computed(() => {
  const name = shownItem.value?.name
  return confirmingDelete.value
    ? `Delete ${name}?`
    : `Quick actions for ${name}`
})

// Back would close the sheet, which has to wait until the item is deleted.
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

async function confirmDelete(item: T): Promise<void> {
  deleting.value = true
  deleteFailed.value = false
  try {
    await props.deleteItem(item)
  }
  catch {
    // If the list lost the item meanwhile, it's gone after all: nothing left to retry.
    if (props.item) {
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
  if (swiped || !props.item)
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
    :open="item !== undefined || deleting"
    :dismissible="!deleting"
    :title="title"
    :description="confirmingDelete && !deleteFailed ? 'This can\'t be undone.' : undefined"
    :content="{
      onOpenAutoFocus: focusSheet,
      onCloseAutoFocus: (event: Event) => emit('closeAutoFocus', event),
    }"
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
      v-if="shownItem"
      #body
    >
      <div
        @pointerdown.capture="onPress"
        @click.capture="ignoreClickAfterSwipe"
      >
        <div class="absolute inset-x-3 bottom-full mb-5">
          <slot
            name="highlighted"
            :item="shownItem"
          />
        </div>
        <div
          ref="views"
          class="grid grid-cols-1 items-start *:[grid-area:1/1]"
        >
          <div
            class="flex flex-col gap-3"
            :class="{ invisible: confirmingDelete }"
          >
            <slot
              name="actions"
              :item="shownItem"
            />
            <UButton
              block
              icon="i-lucide-trash-2"
              size="xl"
              color="neutral"
              variant="outline"
              class="justify-start gap-4 rounded-2xl bg-transparent px-5 py-4 text-lg font-semibold text-stamp ring-2 ring-stamp/30 hover:bg-stamp/10"
              @click="confirmingDelete = true"
            >
              {{ deleteLabel }}
            </UButton>
          </div>
          <BaseDeleteConfirmation
            :name="shownItem.name"
            :confirm-label="deleteLabel"
            :failed-message="deleteFailedMessage"
            :deleting="deleting"
            :failed="deleteFailed"
            :class="{ invisible: !confirmingDelete }"
            @confirm="confirmDelete(shownItem)"
            @cancel="showActions"
          />
        </div>
      </div>
    </template>
  </UDrawer>
</template>

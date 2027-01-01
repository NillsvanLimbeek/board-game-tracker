<script setup lang="ts">
import type { Game, Section } from 'contracts'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { useDeleteSectionMutation, useOrderSectionsMutation } from '@/api/condensed-rules'
import { useDragToReorder } from '@/composables/use-drag-to-reorder'
import { useItemSheet } from '@/composables/use-item-sheet'
import { useStayWhileRunning } from '@/composables/use-stay-while-running'
import { useUnsavedChanges } from '@/composables/use-unsaved-changes'
import { deleteSectionWarning } from '@/lib/utils/delete-warnings'
import { expansionOf } from '@/lib/utils/expansions'
import { houseRulesOfSection } from '@/lib/utils/house-rules'

interface Props {
  game: Game
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  edit: [sectionId: number]
}>()

const { mutateAsync: orderSections } = useOrderSectionsMutation()
const { mutateAsync: deleteSection } = useDeleteSectionMutation()

let savedIds = props.game.sections.map(({ id }) => id)
const sections = ref<Section[]>([...props.game.sections])
const announcement = ref('')
const saving = ref(false)
const saveFailed = ref(false)

const list = useTemplateRef<HTMLElement>('list')

function hasNewOrder(): boolean {
  return sections.value.some(({ id }, index) => id !== savedIds[index])
}

const { asking, stay, allowLeaving } = useUnsavedChanges({
  hasChanges: hasNewOrder,
  isSaving: () => saving.value,
})

function reorder(from: number, to: number): void {
  sections.value.splice(to, 0, ...sections.value.splice(from, 1))
}

const { draggedId } = useDragToReorder({ list, sections, reorder })

async function move(section: Section, step: -1 | 1, handle: HTMLElement): Promise<void> {
  const from = sections.value.findIndex(({ id }) => id === section.id)
  const to = from + step
  if (to < 0 || to >= sections.value.length)
    return
  reorder(from, to)
  announcement.value = `${section.heading} moved to position ${to + 1} of ${sections.value.length}`
  // Moving the row in the page can take the focus off its handle.
  await nextTick()
  handle.focus()
}

function discard(): void {
  allowLeaving()
  emit('close')
}

async function saveOrder(): Promise<boolean> {
  saveFailed.value = false
  if (!hasNewOrder())
    return true
  const sectionIds = sections.value.map(({ id }) => id)
  saving.value = true
  try {
    await orderSections({ gameId: props.game.id, sectionIds })
    savedIds = sectionIds
    return true
  }
  catch {
    saveFailed.value = true
    return false
  }
  finally {
    saving.value = false
  }
}

let lastAction = onSubmit

async function onSubmit(): Promise<void> {
  lastAction = onSubmit
  if (await saveOrder())
    emit('close')
}

async function onEdit(sectionId: number): Promise<void> {
  lastAction = () => onEdit(sectionId)
  if (await saveOrder())
    emit('edit', sectionId)
}

const { item: chosenSection, isOpenInUrl: deleteSheetIsInUrl, open: askToDelete, close: closeDeleteSheet } = useItemSheet(
  computed(() => sections.value.map(({ id, heading }) => ({ id, name: heading }))),
)

// Part of the item, so the sheet keeps showing it while it slides out after deleting.
const sectionToDelete = computed(() => {
  if (!chosenSection.value)
    return undefined

  return {
    ...chosenSection.value,
    deleteWarning: deleteSectionWarning(props.game, chosenSection.value.id),
  }
})

const onDelete = useStayWhileRunning(async (sectionId: number) => {
  await deleteSection({ gameId: props.game.id, id: sectionId })
  savedIds = savedIds.filter(id => id !== sectionId)
  sections.value = sections.value.filter(({ id }) => id !== sectionId)
  // Its "Try again" may be about editing this Section.
  saveFailed.value = false
})

// Leaving goes back in the history, so the sheet's own entry has to be gone first.
watch(() => sections.value.length === 0 && !deleteSheetIsInUrl.value, (nothingLeft) => {
  if (nothingLeft)
    emit('close')
})
</script>

<template>
  <main>
    <form @submit.prevent="onSubmit">
      <div class="sticky top-0 z-10 bg-bg">
        <BaseFormHeader
          :overline="game.name"
          title="Arrange"
          submit-label="Done"
          :saving="saving"
          @cancel="emit('close')"
        />
        <SaveFailedBanner
          v-if="saveFailed"
          class="mx-4 my-4"
          @retry.prevent="lastAction()"
        >
          <strong class="font-bold">Couldn't save the order.</strong>
        </SaveFailedBanner>
      </div>

      <div
        class="px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        :inert="saving"
      >
        <p
          v-if="sections.length > 1"
          class="mb-3 flex items-center gap-1.5 px-1 text-base text-muted"
        >
          Hold
          <UIcon
            name="i-lucide-grip-vertical"
            class="size-5"
            aria-label="the handle"
            role="img"
          />
          and drag to reorder.
        </p>
        <ul
          ref="list"
          class="flex flex-col gap-2"
        >
          <SectionArrangerRow
            v-for="section in sections"
            :key="section.id"
            :section="section"
            :expansion="expansionOf(game, section)"
            :house-rule-count="houseRulesOfSection(game, section.id).length"
            :dragged="section.id === draggedId"
            @move="(step, handle) => move(section, step, handle)"
            @edit="onEdit(section.id)"
            @delete="askToDelete({ id: section.id, name: section.heading })"
          />
        </ul>
      </div>
      <p
        role="status"
        class="sr-only"
      >
        {{ announcement }}
      </p>
    </form>
  </main>

  <BaseActionsSheet
    :item="sectionToDelete"
    delete-label="Delete section"
    delete-failed-message="Couldn't delete the Section. Try again."
    :delete-item="({ id }) => onDelete(id)"
    @close="closeDeleteSheet"
  />

  <LeaveConfirmation
    :open="asking"
    @stay="stay"
    @discard="discard"
  >
    Your new order will be lost.
  </LeaveConfirmation>
</template>

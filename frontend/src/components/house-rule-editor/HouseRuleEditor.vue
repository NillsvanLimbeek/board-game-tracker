<script setup lang="ts">
import type { FormErrorEvent } from '@nuxt/ui'
import type { Game, HouseRule, HouseRuleRequest } from 'contracts'
import { HouseRuleRequestSchema } from 'contracts'
import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
import { useCreateHouseRuleMutation, useDeleteHouseRuleMutation, useUpdateHouseRuleMutation } from '@/api/house-rules'
import { useQuickActions } from '@/composables/use-quick-actions'
import { HOUSE_RULE_LOOK_CLASSES, WHOLE_GAME_LABEL } from '@/lib/constants/house-rules'
import { hideKeyboard } from '@/lib/utils/keyboard'

interface Props {
  game: Game
  houseRule?: HouseRule
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const { mutateAsync: createHouseRule } = useCreateHouseRuleMutation()
const { mutateAsync: updateHouseRule } = useUpdateHouseRuleMutation()
const { mutateAsync: deleteHouseRule } = useDeleteHouseRuleMutation()

const saved: HouseRuleRequest = {
  text: props.houseRule?.text ?? '',
  sectionId: props.houseRule?.sectionId ?? null,
}
const state = reactive<HouseRuleRequest>({ ...saved })

// Its Section can be deleted on another device meanwhile. Saving it would keep failing.
watch(() => props.game.sections, (sections) => {
  if (sections.some(({ id }) => id === state.sectionId))
    return
  if (saved.sectionId === state.sectionId)
    saved.sectionId = null
  state.sectionId = null
})

const editor = useTemplateRef('editor')

const missingTextMessage = ref<string>()
const textError = computed(() => {
  if (state.text.trim() !== '')
    return undefined

  return missingTextMessage.value
})

function showMissingText({ errors }: FormErrorEvent): void {
  missingTextMessage.value = errors[0]?.message
  editor.value?.focusText()
}

const chosenName = computed(() =>
  props.game.sections.find(({ id }) => id === state.sectionId)?.heading ?? WHOLE_GAME_LABEL)

async function save(fields: HouseRuleRequest): Promise<void> {
  if (props.houseRule)
    await updateHouseRule({ gameId: props.game.id, id: props.houseRule.id, fields })
  else
    await createHouseRule({ gameId: props.game.id, fields })
}

const DELETED_NAME = 'this house rule'
const deletable = computed(() => {
  if (!props.houseRule)
    return []

  return [
    { id: props.houseRule.id, name: DELETED_NAME },
  ]
})
const { item: itemToDelete, isOpenInUrl: deleteSheetIsInUrl, open: askToDelete, close: closeDeleteSheet } = useQuickActions(deletable)
const deleted = ref(false)

async function onDelete(id: number): Promise<void> {
  await deleteHouseRule({ gameId: props.game.id, id })
  deleted.value = true
}

// Leaving goes back in the history, so the sheet's own entry has to be gone first.
watch(() => deleted.value && !deleteSheetIsInUrl.value, (mayLeave) => {
  if (mayLeave)
    editor.value?.leave()
})
</script>

<template>
  <BaseMarkdownEditor
    ref="editor"
    v-model:text="state.text"
    :overline="game.name"
    :title="houseRule ? 'Edit house rule' : 'New house rule'"
    icon="i-lucide-house"
    :schema="HouseRuleRequestSchema"
    :saved="saved"
    :state="state"
    :save="save"
    text-label="Rule"
    text-label-hidden-while-writing
    text-placeholder="What does your table do differently? One or two sentences is plenty."
    :text-class="`min-h-40 ${HOUSE_RULE_LOOK_CLASSES}`"
    :text-error="textError"
    :autofocus-text="!houseRule"
    leave-description="Your changes to this house rule will be lost."
    @invalid="showMissingText"
    @close="emit('close')"
  >
    <template
      v-if="game.sections.length > 0"
      #above="{ writing }"
    >
      <!-- Taking the focus on press would already bring back the chips, moving "Change" away before the click. -->
      <div
        v-if="writing"
        data-testid="writing-summary"
        class="-mb-2 flex items-center gap-3 rounded-2xl bg-card py-1 pr-1 pl-4 text-base"
        @mousedown.prevent
      >
        <p class="min-w-0 flex-1 wrap-break-word text-muted">
          For <strong class="font-semibold text-text">{{ chosenName }}</strong>
        </p>
        <BaseGhostButton
          class="text-base text-muted"
          @click="hideKeyboard"
        >
          Change
        </BaseGhostButton>
      </div>
    </template>

    <template #below="{ writing }">
      <HouseRuleSectionField
        v-if="game.sections.length > 0 && !writing"
        v-model="state.sectionId"
        :sections="game.sections"
      />
      <BaseActionButton
        v-if="houseRule"
        v-show="!writing"
        kind="danger"
        icon="i-lucide-trash-2"
        class="mt-2 justify-center gap-3"
        @click="askToDelete({ id: houseRule.id, name: DELETED_NAME })"
      >
        Delete house rule
      </BaseActionButton>
    </template>
  </BaseMarkdownEditor>

  <BaseActionsSheet
    :item="itemToDelete"
    delete-label="Delete house rule"
    delete-failed-message="Couldn't delete the House rule. Try again."
    :delete-item="({ id }) => onDelete(id)"
    @close="closeDeleteSheet"
  />
</template>

<script setup lang="ts">
import type { FormErrorEvent } from '@nuxt/ui'
import type { Game, HouseRule, HouseRuleRequest } from 'contracts'
import { HouseRuleRequestSchema } from 'contracts'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useCreateHouseRuleMutation, useDeleteHouseRuleMutation, useUpdateHouseRuleMutation } from '@/api/house-rules'
import { useEditorFields } from '@/composables/use-editor-fields'
import { WHOLE_GAME_LABEL } from '@/lib/constants/house-rules'
import { expansionOf } from '@/lib/utils/expansions'
import { expansionsHiding, sectionOf } from '@/lib/utils/house-rules'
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

function newestFields(): HouseRuleRequest {
  return {
    text: props.houseRule?.text ?? '',
    sectionId: sectionOf(props.game, props.houseRule)?.id ?? null,
    expansionId: expansionOf(props.game, props.houseRule)?.id ?? null,
  }
}

const { saved, state, followNewest } = useEditorFields(newestFields())

const expansionChosenByHand = ref(false)
const expansionFilledIn = ref(false)
const chosenSection = computed(() => sectionOf(props.game, state))
const chosenExpansion = computed(() => expansionOf(props.game, state))
const hiddenBy = computed(() => expansionsHiding(props.game, state))

watch(() => [props.game, props.houseRule], () => {
  followNewest(newestFields())
  // Otherwise choosing "Whole game" would take off an Expansion that was saved elsewhere.
  if (state.expansionId === saved.expansionId)
    expansionFilledIn.value = false
  // Saving it with a deleted Section or Expansion would keep failing.
  if (!chosenSection.value)
    chooseSection(null)
  if (!chosenExpansion.value)
    state.expansionId = null
})

function chooseExpansion(): void {
  expansionChosenByHand.value = true
  expansionFilledIn.value = false
}

function chooseSection(sectionId: HouseRule['sectionId']): void {
  state.sectionId = sectionId
  if (expansionChosenByHand.value)
    return

  if (chosenSection.value)
    state.expansionId = chosenSection.value.expansionId
  // A saved House rule can be about the whole game and still have an Expansion.
  else if (expansionFilledIn.value)
    state.expansionId = null
  expansionFilledIn.value = chosenSection.value !== undefined
}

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

const chosenName = computed(() => chosenSection.value?.heading ?? WHOLE_GAME_LABEL)

async function save(fields: HouseRuleRequest): Promise<void> {
  if (props.houseRule)
    await updateHouseRule({ gameId: props.game.id, id: props.houseRule.id, fields })
  else
    await createHouseRule({ gameId: props.game.id, fields })
}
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
    text-class="min-h-40"
    :text-error="textError"
    :autofocus-text="!houseRule"
    @invalid="showMissingText"
    @close="emit('close')"
  >
    <template
      v-if="game.sections.length > 0 || game.expansions.length > 0"
      #above="{ writing }"
    >
      <!-- Taking the focus on press would already bring back the chips, moving "Change" away before the click. -->
      <div
        v-if="writing"
        data-testid="writing-summary"
        class="-mb-2 flex items-center gap-3 rounded-2xl bg-card py-1 pr-1 pl-4 text-base"
        @mousedown.prevent
      >
        <p class="flex min-w-1/3 flex-1 items-center gap-2 text-muted">
          For <strong class="min-w-0 font-semibold wrap-break-word text-text">{{ chosenName }}</strong>
        </p>
        <BasePill
          v-if="chosenExpansion"
          kind="expansion"
          :label="chosenExpansion.name"
          class="min-w-0"
        />
        <BaseGhostButton
          class="text-base text-muted"
          @click="hideKeyboard"
        >
          Change
        </BaseGhostButton>
      </div>
    </template>

    <template #below="{ writing, leave }">
      <HouseRuleSectionField
        v-if="game.sections.length > 0 && !writing"
        :model-value="state.sectionId"
        :sections="game.sections"
        @update:model-value="chooseSection"
      />
      <ExpansionField
        v-if="game.expansions.length > 0 && !writing"
        v-model="state.expansionId"
        :expansions="game.expansions"
        hidden-item="rule"
        :hidden-by="hiddenBy"
        :filled-in="expansionFilledIn && state.expansionId !== null"
        @choose="chooseExpansion"
      />
      <DeleteFromEditor
        v-if="houseRule"
        v-show="!writing"
        :id="houseRule.id"
        name="this house rule"
        label="Delete house rule"
        :delete-item="id => deleteHouseRule({ gameId: game.id, id })"
        class="mt-2"
        @deleted="leave"
      />
    </template>

    <template #leaveDescription>
      Your changes to this house rule will be lost.
    </template>
  </BaseMarkdownEditor>
</template>

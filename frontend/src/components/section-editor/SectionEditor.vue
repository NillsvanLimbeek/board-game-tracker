<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Game, Section, SectionRequest } from 'contracts'
import type { CoveredEdges } from '@/lib/types/scroll'
import { SectionRequestSchema } from 'contracts'
import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
import { useCreateSectionMutation, useUpdateSectionMutation } from '@/api/condensed-rules'
import { useKeyboardHeight } from '@/composables/use-keyboard-height'
import { useUnsavedChanges } from '@/composables/use-unsaved-changes'
import { expansionOf } from '@/lib/utils/expansions'

interface Props {
  game: Game
  section?: Section
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const { mutateAsync: createSection } = useCreateSectionMutation()
const { mutateAsync: updateSection } = useUpdateSectionMutation()

const saved: SectionRequest = {
  heading: props.section?.heading ?? '',
  text: props.section?.text ?? '',
  expansionId: props.section?.expansionId ?? null,
}
const state = reactive<SectionRequest>({ ...saved })
const saving = ref(false)
const saveFailed = ref(false)

const { asking, stay, allowLeaving } = useUnsavedChanges({
  hasChanges: () => state.heading !== saved.heading
    || state.text !== saved.text
    || state.expansionId !== saved.expansionId,
  isSaving: () => saving.value,
})

const currentHeading = computed(() => state.heading.trim() || saved.heading)

const headingField = useTemplateRef('headingField')
const textField = useTemplateRef('textField')

const keyboardHeight = useKeyboardHeight()
const isWriting = ref(false)
// The keyboard leaves little room, so the heading takes less while you write below it.
const headingIsCompact = computed(() => isWriting.value && keyboardHeight.value > 0 && state.heading.trim() !== '')

const chosenExpansion = computed(() => expansionOf(props.game, state))

const header = useTemplateRef('header')
const footer = useTemplateRef('footer')

// Read each time the editor scrolls to the caret, as the banner and the keyboard come and go.
const coveredEdges: CoveredEdges = {
  get top() {
    return header.value?.offsetHeight ?? 0
  },
  get bottom() {
    return (footer.value?.offsetHeight ?? 0) + keyboardHeight.value
  },
  left: 0,
  right: 0,
}

watch(keyboardHeight, () => {
  if (isWriting.value)
    textField.value?.scrollToCaret()
}, { flush: 'post' })

function leave(): void {
  allowLeaving()
  emit('close')
}

async function onSubmit({ data }: FormSubmitEvent<SectionRequest>): Promise<void> {
  saveFailed.value = false
  saving.value = true
  try {
    if (props.section)
      await updateSection({ gameId: props.game.id, id: props.section.id, fields: data })
    else
      await createSection({ gameId: props.game.id, fields: data })
  }
  catch {
    saveFailed.value = true
    return
  }
  finally {
    saving.value = false
  }
  leave()
}
</script>

<template>
  <UForm
    :schema="SectionRequestSchema"
    :state="state"
    :validate-on="['input']"
    :loading-auto="false"
    class="isolate flex min-h-full flex-col"
    :style="{ paddingBottom: `${keyboardHeight}px` }"
    @submit="onSubmit"
    @error="headingField?.focus()"
  >
    <div
      ref="header"
      class="sticky top-0 z-10 bg-bg"
    >
      <BaseFormHeader
        :overline="game.name"
        :title="section?.heading ?? 'New section'"
        submit-label="Save"
        :saving="saving"
        @cancel="emit('close')"
      />
      <SaveFailedBanner
        v-if="saveFailed"
        class="mx-4 mt-4"
      >
        <strong class="font-bold">Couldn't save.</strong> Your text is still here.
      </SaveFailedBanner>
    </div>

    <div
      class="flex flex-1 flex-col gap-5 px-5 pt-5 pb-6"
      :inert="saving"
    >
      <div
        v-if="headingIsCompact"
        class="flex items-start gap-3"
      >
        <p class="section min-w-0 flex-1 wrap-break-word">
          {{ state.heading }}
        </p>
        <BasePill
          v-if="chosenExpansion"
          kind="expansion"
          :label="chosenExpansion.name"
          class="mt-1 max-w-1/2"
        />
      </div>
      <SectionHeadingField
        v-show="!headingIsCompact"
        ref="headingField"
        v-model="state.heading"
        :autofocus="!section"
      />
      <SectionExpansionField
        v-if="game.expansions.length > 0"
        v-show="!headingIsCompact"
        v-model="state.expansionId"
        :expansions="game.expansions"
      />

      <SectionTextField
        ref="textField"
        v-model="state.text"
        :covered-edges="coveredEdges"
        @focusin="isWriting = true"
        @focusout="isWriting = false"
      />
    </div>

    <div
      ref="footer"
      class="sticky px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]"
      :style="{ bottom: `${keyboardHeight}px` }"
    >
      <SectionToolbar
        v-if="textField?.editor"
        :editor="textField.editor"
        :keyboard-open="keyboardHeight > 0"
      />
    </div>
  </UForm>

  <LeaveConfirmation
    :open="asking"
    :description="`Your changes to ${currentHeading || 'this section'} will be lost.`"
    @stay="stay"
    @discard="leave"
  >
    Your changes to
    <strong
      v-if="currentHeading"
      class="font-semibold text-text"
    >{{ currentHeading }}</strong>
    <template v-else>
      this section
    </template>
    will be lost.
  </LeaveConfirmation>
</template>

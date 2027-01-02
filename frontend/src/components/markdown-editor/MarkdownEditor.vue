<script setup lang="ts" generic="S extends GenericSchema<{ text: string }>">
import type { FormErrorEvent, FormState, FormSubmitEvent } from '@nuxt/ui'
import type { GenericSchema, InferInput, InferOutput } from 'valibot'
import type { CoveredEdges } from '@/lib/types/scroll'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useErrorToast } from '@/composables/use-error-toast'
import { useKeyboardHeight } from '@/composables/use-keyboard-height'
import { useUnsavedChanges } from '@/composables/use-unsaved-changes'
import { MAX_LIST_LEVELS } from '@/lib/constants/markdown'

interface Props {
  overline: string
  title: string
  icon?: string
  schema: S
  saved: InferInput<S>
  save: (fields: InferOutput<S>) => Promise<unknown>
  textLabel: string
  textLabelHiddenWhileWriting?: boolean
  textPlaceholder: string
  textClass: string
  autofocusText?: boolean
  otherFieldFocused?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  otherFieldInvalid: []
}>()

defineSlots<{
  above?: (props: { writing: boolean }) => unknown
  below?: (props: { writing: boolean, keyboardOpen: boolean, leave: () => void }) => unknown
  leaveDescription: () => unknown
}>()

// Changed in place, so the caller has to pass a reactive object.
const state = defineModel<InferInput<S>>('state', { required: true })

const saving = ref(false)
const saveFailed = ref(false)

const { asking, stay, allowLeaving } = useUnsavedChanges({
  hasChanges: () => (Object.keys(props.saved) as (keyof InferInput<S>)[]).some(key => state.value[key] !== props.saved[key]),
  isSaving: () => saving.value,
})

const textField = useTemplateRef('textField')

const invalidTextMessage = ref<string>()
const textError = computed(() => {
  if (state.value.text.trim() !== '')
    return undefined

  return invalidTextMessage.value
})

function onInvalid({ errors }: FormErrorEvent): void {
  const error = errors.find(({ name }) => name === 'text')
  invalidTextMessage.value = error?.message
  if (error)
    textField.value?.focus()
  else
    emit('otherFieldInvalid')
}

const showErrorToast = useErrorToast()

// Without a word, text that was cut to move it would seem to be gone.
function onPasteTooDeep(): void {
  showErrorToast(`Couldn't paste. Lists can be ${MAX_LIST_LEVELS} levels deep at most.`)
}

const keyboardHeight = useKeyboardHeight()
const keyboardOpen = computed(() => keyboardHeight.value > 0)
const textIsFocused = ref(false)
// The keyboard leaves little room, so what's around the text takes less while you write.
const writing = computed(() => textIsFocused.value && keyboardOpen.value)
// Going by the text instead would hide the toolbar between "Hide keyboard" and the keyboard closing.
const toolbarHidden = computed(() => props.otherFieldFocused && keyboardOpen.value)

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
  if (textIsFocused.value)
    textField.value?.scrollToCaret()
}, { flush: 'post' })

watch(toolbarHidden, (hidden) => {
  if (hidden)
    return

  // A tap on the text moves the focus first. The editor only knows the new caret after this event.
  document.addEventListener('selectionchange', () => {
    if (textIsFocused.value)
      textField.value?.scrollToCaret()
  }, { once: true })
})

function leave(): void {
  allowLeaving()
  emit('close')
}

async function onSubmit({ data }: FormSubmitEvent<InferOutput<S>>): Promise<void> {
  saveFailed.value = false
  saving.value = true
  try {
    await props.save(data)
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
    :schema="schema"
    :state="(state as FormState<S>)"
    :validate-on="['input']"
    :loading-auto="false"
    class="isolate flex min-h-full flex-col"
    :style="{ paddingBottom: `${keyboardHeight}px` }"
    @submit="onSubmit"
    @error="onInvalid"
  >
    <div
      ref="header"
      class="sticky top-0 z-10 bg-bg"
    >
      <BaseFormHeader
        :overline="overline"
        :title="title"
        :icon="icon"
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
      <slot
        name="above"
        :writing="writing"
      />
      <BaseMarkdownField
        ref="textField"
        v-model="state.text"
        :label="textLabel"
        :label-hidden="textLabelHiddenWhileWriting && writing"
        :placeholder="textPlaceholder"
        :field-class="textClass"
        :error="textError"
        :autofocus="autofocusText"
        :covered-edges="coveredEdges"
        @paste-too-deep="onPasteTooDeep"
        @focusin="textIsFocused = true"
        @focusout="textIsFocused = false"
      />
      <slot
        name="below"
        :writing="writing"
        :keyboard-open="keyboardOpen"
        :leave="leave"
      />
    </div>

    <div
      v-show="!toolbarHidden"
      ref="footer"
      data-bottom-bar
      class="sticky px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]"
      :style="{ bottom: `${keyboardHeight}px` }"
    >
      <BaseMarkdownToolbar
        v-if="textField?.editor"
        :editor="textField.editor"
        :keyboard-open="keyboardOpen"
      />
    </div>
  </UForm>

  <LeaveConfirmation
    :open="asking"
    @stay="stay"
    @discard="leave"
  >
    <slot name="leaveDescription" />
  </LeaveConfirmation>
</template>

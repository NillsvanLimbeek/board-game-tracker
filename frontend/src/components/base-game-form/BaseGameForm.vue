<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'
import type { Game, UpdateGameRequest } from 'contracts'
import { DifficultySchema, GameNameSchema, TagNameSchema } from 'contracts'
import * as v from 'valibot'
import { computed, reactive, ref, useTemplateRef } from 'vue'
import { ApiError } from '@/api/client'
import { DUPLICATE_GAME_MESSAGE } from '@/lib/constants/games'
import { parseDifficulty } from '@/lib/utils/difficulty'
import { isSameName } from '@/lib/utils/names'
import { tagsInUse } from '@/lib/utils/tags'

interface Props {
  games?: Game[]
  editedGame?: Game
  save: (game: UpdateGameRequest) => Promise<unknown>
  saveFailedMessage: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

defineSlots<{
  heading: () => unknown
  submitLabel: () => unknown
}>()

/**
 * The form's fields as typed, checked with the API's rules: the Difficulty text is read
 * as a number first. Outputs a valid request body.
 */
const GameFormSchema = v.object({
  name: GameNameSchema,
  difficulty: v.pipe(v.string(), v.transform(parseDifficulty), DifficultySchema),
  tags: v.array(TagNameSchema),
})

type GameFormState = v.InferInput<typeof GameFormSchema>

// Card-coloured fields with the "yours" yellow ring while focused, as in the design,
// and the error ring while invalid. Used with variant="none", which brings no ring of its own.
const inputUi = { base: 'rounded-2xl bg-card py-4 ring-2 ring-transparent focus-visible:ring-yours aria-invalid:ring-error' }

const state = reactive<GameFormState>({
  name: props.editedGame?.name ?? '',
  difficulty: props.editedGame?.difficulty?.toString() ?? '',
  tags: props.editedGame?.tags.map(tag => tag.name) ?? [],
})
const existingTags = computed(() => tagsInUse(props.games ?? []).map(tag => tag.name))
const form = useTemplateRef('form')
const tagSelect = useTemplateRef('tagSelect')
const saveFailed = ref(false)

function isTaken(name: string): boolean {
  return props.games?.some(game => game.id !== props.editedGame?.id && isSameName(game.name, name)) ?? false
}

function validate(state: Partial<GameFormState>): FormError[] {
  return isTaken(state.name ?? '')
    ? [
        { name: 'name', message: DUPLICATE_GAME_MESSAGE },
      ]
    : []
}

async function onSubmit(event: FormSubmitEvent<v.InferOutput<typeof GameFormSchema>>): Promise<void> {
  saveFailed.value = false
  try {
    // A Tag typed but not entered counts too.
    tagSelect.value?.pickTypedName()
    await props.save({ ...event.data, tags: state.tags })
  }
  catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      form.value?.setErrors([
        { name: 'name', message: DUPLICATE_GAME_MESSAGE },
      ], 'name')
    }
    else {
      saveFailed.value = true
    }
  }
}
</script>

<template>
  <UForm
    v-slot="{ loading }"
    ref="form"
    :schema="GameFormSchema"
    :state="state"
    :validate="validate"
    class="flex min-h-full flex-col"
    @submit="onSubmit"
  >
    <div class="flex-1 px-5 pt-6 pb-8">
      <UButton
        aria-label="Close"
        :disabled="loading"
        icon="i-lucide-x"
        color="neutral"
        variant="soft"
        class="mb-6 size-12 justify-center rounded-2xl bg-raised text-text hover:bg-card"
        @click="emit('close')"
      />

      <div class="mb-8">
        <slot name="heading" />
      </div>

      <div class="flex flex-col gap-6">
        <UFormField
          label="Name"
          name="name"
          eager-validation
          :ui="{ label: 'label uppercase text-muted' }"
        >
          <UInput
            v-model="state.name"
            autocomplete="off"
            size="xl"
            :ui="inputUi"
            variant="none"
            class="w-full"
          />
          <template #error="{ error }">
            <LibraryText
              v-if="error"
              :text="String(error)"
            />
          </template>
        </UFormField>

        <UFormField
          label="Difficulty"
          name="difficulty"
          help="1 is light, 5 is heavy. Decimals are fine."
          :ui="{ label: 'label uppercase text-muted' }"
        >
          <UInput
            v-model="state.difficulty"
            inputmode="decimal"
            autocomplete="off"
            size="xl"
            :ui="inputUi"
            variant="none"
            class="w-full"
          >
            <template #trailing>
              <span class="font-semibold text-muted">/ 5</span>
            </template>
          </UInput>
        </UFormField>

        <UFormField
          label="Tags"
          name="tags"
          :ui="{ label: 'label uppercase text-muted' }"
        >
          <TagSelect
            ref="tagSelect"
            v-model="state.tags"
            :existing-tags="existingTags"
          />
        </UFormField>
      </div>
    </div>

    <ActionFooter
      type="submit"
      :disabled="loading"
    >
      <template #above>
        <p
          v-if="saveFailed"
          role="alert"
          class="mb-3 text-center text-stamp"
        >
          {{ saveFailedMessage }}
        </p>
      </template>
      <slot name="submitLabel" />
    </ActionFooter>
  </UForm>
</template>

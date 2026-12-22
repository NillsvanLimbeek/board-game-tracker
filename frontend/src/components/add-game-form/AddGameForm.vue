<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'
import type { Game } from 'shared'
import { CreateGameRequestSchema, DifficultySchema, TagNameSchema } from 'shared'
import * as v from 'valibot'
import { computed, reactive, ref, useTemplateRef } from 'vue'
import { ApiError } from '@/api/client'
import { useCreateGameMutation } from '@/api/games'
import { DUPLICATE_GAME_MESSAGE } from '@/lib/constants/games'
import { parseDifficulty } from '@/lib/utils/difficulty'
import { isSameName } from '@/lib/utils/names'
import { tagsInUse } from '@/lib/utils/tags'

interface Props {
  /** The Library as cached, for its Tags and to flag a taken name while typing; the API has the final say. */
  games?: Game[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  added: [game: Game]
  close: []
}>()

/**
 * The add form's fields as typed, checked with the `POST /api/games` rules: the
 * Difficulty text is read as a number first. Outputs a valid request body.
 */
const AddGameFormSchema = v.object({
  name: CreateGameRequestSchema.entries.name,
  difficulty: v.pipe(v.string(), v.transform(parseDifficulty), DifficultySchema),
  tags: v.array(TagNameSchema),
})

type AddGameFormState = v.InferInput<typeof AddGameFormSchema>

// Card-coloured fields with the "yours" yellow ring while focused, as in the design,
// and the error ring while invalid. Used with variant="none", which brings no ring of its own.
const inputUi = { base: 'rounded-2xl bg-card py-4 ring-2 ring-transparent focus-visible:ring-yours aria-invalid:ring-error' }

const state = reactive<AddGameFormState>({ name: '', difficulty: '', tags: [] })
const existingTags = computed(() => tagsInUse(props.games ?? []).map(tag => tag.name))
const form = useTemplateRef('form')
const tagSelect = useTemplateRef('tagSelect')
const saveFailed = ref(false)
const { mutateAsync: createGame } = useCreateGameMutation()

function isTaken(name: string): boolean {
  return props.games?.some(game => isSameName(game.name, name)) ?? false
}

function validate(state: Partial<AddGameFormState>): FormError[] {
  return isTaken(state.name ?? '')
    ? [
        { name: 'name', message: DUPLICATE_GAME_MESSAGE },
      ]
    : []
}

async function onSubmit(event: FormSubmitEvent<v.InferOutput<typeof AddGameFormSchema>>): Promise<void> {
  saveFailed.value = false
  try {
    // A Tag typed but not entered counts too.
    tagSelect.value?.pickTypedName()
    emit('added', await createGame({ ...event.data, tags: state.tags }))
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
    ref="form"
    :schema="AddGameFormSchema"
    :state="state"
    :validate="validate"
    class="flex min-h-full flex-col"
    @submit="onSubmit"
  >
    <div class="flex-1 px-5 pt-6 pb-8">
      <UButton
        aria-label="Close"
        color="neutral"
        variant="soft"
        class="mb-6 size-12 justify-center rounded-2xl bg-raised text-text hover:bg-card"
        @click="emit('close')"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          class="size-5"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
        >
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </UButton>

      <p class="label text-muted uppercase">
        Add a game
      </p>
      <h1 class="display mb-8">
        The basics
      </h1>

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

    <ActionFooter type="submit">
      <template #above>
        <p
          v-if="saveFailed"
          role="alert"
          class="mb-3 text-center text-stamp"
        >
          Couldn't add the Game. Try again.
        </p>
      </template>
      Add to <span class="capitalize">library</span>
    </ActionFooter>
  </UForm>
</template>

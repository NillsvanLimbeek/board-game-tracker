<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'
import type { Game, UpdateGameRequest } from 'contracts'
import { DifficultySchema, GameNameSchema, PlayerCountSchema, TagNameSchema } from 'contracts'
import * as v from 'valibot'
import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
import { ApiError } from '@/api/client'
import { DUPLICATE_GAME_MESSAGE } from '@/lib/constants/games'
import { parseDecimal } from '@/lib/utils/decimals'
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

const DecimalFieldSchema = v.pipe(v.string(), v.transform(parseDecimal))

const GameFormSchema = v.intersect([
  v.object({
    name: GameNameSchema,
    difficulty: v.pipe(DecimalFieldSchema, DifficultySchema),
    tags: v.array(TagNameSchema),
  }),
  v.pipe(
    v.object({
      minPlayers: DecimalFieldSchema,
      maxPlayers: DecimalFieldSchema,
    }),
    PlayerCountSchema,
  ),
])

type GameFormState = v.InferInput<typeof GameFormSchema>

const state = reactive<GameFormState>({
  name: props.editedGame?.name ?? '',
  minPlayers: props.editedGame?.minPlayers?.toString() ?? '',
  maxPlayers: props.editedGame?.maxPlayers?.toString() ?? '',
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
  if (isTaken(state.name ?? '')) {
    return [
      { name: 'name', message: DUPLICATE_GAME_MESSAGE },
    ]
  }

  return []
}

// The form only checks the field being changed, while each of these can solve the other's error.
watch(() => [state.minPlayers, state.maxPlayers], () => {
  for (const name of ['minPlayers', 'maxPlayers'] as const) {
    if (form.value?.getErrors(name).length)
      form.value.validate({ name, silent: true })
  }
})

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
      <BaseIconButton
        aria-label="Close"
        :disabled="loading"
        icon="i-lucide-x"
        class="mb-6"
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
        >
          <UInput
            v-model="state.name"
            autocomplete="off"
            size="xl"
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

        <div class="grid grid-cols-2 gap-3">
          <UFormField
            label="Minimum players"
            name="minPlayers"
          >
            <UInput
              v-model="state.minPlayers"
              inputmode="numeric"
              autocomplete="off"
              size="xl"
              variant="none"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Maximum players"
            name="maxPlayers"
          >
            <UInput
              v-model="state.maxPlayers"
              inputmode="numeric"
              autocomplete="off"
              size="xl"
              variant="none"
              class="w-full"
            />
          </UFormField>
        </div>

        <UFormField
          label="Difficulty"
          name="difficulty"
          help="1 is light, 5 is heavy. Decimals are fine."
        >
          <UInput
            v-model="state.difficulty"
            inputmode="decimal"
            autocomplete="off"
            size="xl"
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

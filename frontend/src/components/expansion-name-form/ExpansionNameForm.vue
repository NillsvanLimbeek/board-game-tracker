<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'
import type { CreateExpansionRequest, Expansion } from 'contracts'
import { CreateExpansionRequestSchema } from 'contracts'
import { onMounted, reactive, ref, useTemplateRef } from 'vue'
import { ApiError } from '@/api/client'
import { DUPLICATE_EXPANSION_MESSAGE } from '@/lib/constants/expansions'
import { isSameName } from '@/lib/utils/names'

interface Props {
  expansions: Expansion[]
  renamedExpansion?: Expansion
  save: (name: string) => Promise<unknown>
  submitLabel: string
  saveFailedMessage: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  cancel: []
}>()

const state = reactive<CreateExpansionRequest>({
  name: props.renamedExpansion?.name ?? '',
})
const form = useTemplateRef('form')
const input = useTemplateRef('input')
const saveFailed = ref(false)

onMounted(() => input.value?.inputRef?.focus())

function validate({ name = '' }: Partial<CreateExpansionRequest>): FormError[] {
  const isTaken = props.expansions.some(expansion =>
    expansion.id !== props.renamedExpansion?.id && isSameName(expansion.name, name))
  if (isTaken) {
    return [
      { name: 'name', message: DUPLICATE_EXPANSION_MESSAGE },
    ]
  }

  return []
}

async function onSubmit({ data }: FormSubmitEvent<CreateExpansionRequest>): Promise<void> {
  saveFailed.value = false
  try {
    await props.save(data.name)
  }
  catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      form.value?.setErrors([
        { name: 'name', message: DUPLICATE_EXPANSION_MESSAGE },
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
    :schema="CreateExpansionRequestSchema"
    :state="state"
    :validate="validate"
    class="rounded-2xl bg-card p-4"
    @submit="onSubmit"
  >
    <UFormField
      label="Expansion name"
      name="name"
      eager-validation
      :ui="{ label: 'label uppercase text-muted' }"
    >
      <UInput
        ref="input"
        v-model="state.name"
        autocomplete="off"
        size="xl"
        variant="none"
        :ui="{ base: 'rounded-xl bg-bg py-3 ring-2 ring-transparent focus-visible:ring-yours aria-invalid:ring-error' }"
        class="w-full"
      />
    </UFormField>
    <p
      v-if="saveFailed"
      role="alert"
      class="mt-2 text-sm text-stamp"
    >
      {{ saveFailedMessage }}
    </p>
    <div class="mt-4 flex justify-end gap-2">
      <UButton
        size="xl"
        color="neutral"
        variant="ghost"
        :disabled="loading"
        class="rounded-xl font-semibold text-text hover:bg-raised"
        @click="emit('cancel')"
      >
        Cancel
      </UButton>
      <BasePrimaryButton
        type="submit"
        :disabled="loading"
        class="rounded-xl px-5 py-2 text-lg"
      >
        {{ submitLabel }}
      </BasePrimaryButton>
    </div>
  </UForm>
</template>

<script setup lang="ts">
import type { Game, Section, SectionRequest } from 'contracts'
import { SectionRequestSchema } from 'contracts'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useCreateSectionMutation, useDeleteSectionMutation, useUpdateSectionMutation } from '@/api/condensed-rules'
import { useEditorFields } from '@/composables/use-editor-fields'
import { deleteSectionWarning } from '@/lib/utils/delete-warnings'
import { expansionOf, offExpansions } from '@/lib/utils/expansions'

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
const { mutateAsync: deleteSection } = useDeleteSectionMutation()

function newestFields(): SectionRequest {
  return {
    heading: props.section?.heading ?? '',
    text: props.section?.text ?? '',
    expansionId: expansionOf(props.game, props.section)?.id ?? null,
  }
}

const { saved, state, followNewest } = useEditorFields(newestFields())

const currentHeading = computed(() => state.heading.trim() || saved.heading)

const headingField = useTemplateRef('headingField')
const headingIsFocused = ref(false)

function headingIsCompact(writing: boolean): boolean {
  return writing && state.heading.trim() !== ''
}

const chosenExpansion = computed(() => expansionOf(props.game, state))
const hiddenBy = computed(() => offExpansions(props.game, [state]))

watch(() => [props.game, props.section], () => {
  followNewest(newestFields())
  // Saving it with a deleted Expansion would keep failing.
  if (!chosenExpansion.value)
    state.expansionId = null
})

async function save(fields: SectionRequest): Promise<void> {
  if (props.section)
    await updateSection({ gameId: props.game.id, id: props.section.id, fields })
  else
    await createSection({ gameId: props.game.id, fields })
}
</script>

<template>
  <BaseMarkdownEditor
    v-model:state="state"
    :overline="game.name"
    :title="section?.heading ?? 'New section'"
    :schema="SectionRequestSchema"
    :saved="saved"
    :save="save"
    text-label="Text"
    text-placeholder="Write the rule as you'd explain it at the table…"
    text-class="min-h-60"
    :other-field-focused="headingIsFocused"
    @other-field-invalid="headingField?.focus()"
    @close="emit('close')"
  >
    <template #above="{ writing }">
      <BaseLabelledHeading
        v-if="headingIsCompact(writing)"
        :label="chosenExpansion?.name"
        align="start"
      >
        <p class="section">
          {{ state.heading }}
        </p>
      </BaseLabelledHeading>
      <!-- The types of Nuxt UI's form field don't take focus listeners. -->
      <div
        v-show="!headingIsCompact(writing)"
        @focusin="headingIsFocused = true"
        @focusout="headingIsFocused = false"
      >
        <SectionHeadingField
          ref="headingField"
          v-model="state.heading"
          :autofocus="!section"
        />
      </div>
      <ExpansionField
        v-if="game.expansions.length > 0"
        v-show="!headingIsCompact(writing)"
        v-model="state.expansionId"
        :expansions="game.expansions"
        hidden-item="section"
        :hidden-by="hiddenBy"
      />
    </template>

    <template #below="{ keyboardOpen, leave }">
      <DeleteFromEditor
        v-if="section"
        v-show="!keyboardOpen"
        :id="section.id"
        :name="section.heading"
        label="Delete section"
        :warning="deleteSectionWarning(game, section.id)"
        :delete-item="id => deleteSection({ gameId: game.id, id })"
        class="mt-2"
        @deleted="leave"
      />
    </template>

    <template #leaveDescription>
      Your changes to
      <strong
        v-if="currentHeading"
        class="font-semibold text-text"
      >{{ currentHeading }}</strong>
      <template v-else>
        this section
      </template>
      will be lost.
    </template>
  </BaseMarkdownEditor>
</template>

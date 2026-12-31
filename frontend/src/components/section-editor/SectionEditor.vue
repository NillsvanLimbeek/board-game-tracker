<script setup lang="ts">
import type { Game, Section, SectionRequest } from 'contracts'
import { SectionRequestSchema } from 'contracts'
import { computed, reactive, useTemplateRef } from 'vue'
import { useCreateSectionMutation, useDeleteSectionMutation, useUpdateSectionMutation } from '@/api/condensed-rules'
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

const saved: SectionRequest = {
  heading: props.section?.heading ?? '',
  text: props.section?.text ?? '',
  expansionId: props.section?.expansionId ?? null,
}
const state = reactive<SectionRequest>({ ...saved })

const currentHeading = computed(() => state.heading.trim() || saved.heading)

const headingField = useTemplateRef('headingField')

function headingIsCompact(writing: boolean): boolean {
  return writing && state.heading.trim() !== ''
}

const chosenExpansion = computed(() => expansionOf(props.game, state))
const hiddenBy = computed(() => offExpansions(props.game, [state]))

async function save(fields: SectionRequest): Promise<void> {
  if (props.section)
    await updateSection({ gameId: props.game.id, id: props.section.id, fields })
  else
    await createSection({ gameId: props.game.id, fields })
}
</script>

<template>
  <BaseMarkdownEditor
    v-model:text="state.text"
    :overline="game.name"
    :title="section?.heading ?? 'New section'"
    :schema="SectionRequestSchema"
    :saved="saved"
    :state="state"
    :save="save"
    text-label="Text"
    text-placeholder="Write the rule as you'd explain it at the table…"
    text-class="min-h-60"
    :leave-description="`Your changes to ${currentHeading || 'this section'} will be lost.`"
    @invalid="headingField?.focus()"
    @close="emit('close')"
  >
    <template #above="{ writing }">
      <div
        v-if="headingIsCompact(writing)"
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
        v-show="!headingIsCompact(writing)"
        ref="headingField"
        v-model="state.heading"
        :autofocus="!section"
      />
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

    <template
      v-if="currentHeading"
      #leaveDescription
    >
      Your changes to
      <strong class="font-semibold text-text">{{ currentHeading }}</strong>
      will be lost.
    </template>
  </BaseMarkdownEditor>
</template>

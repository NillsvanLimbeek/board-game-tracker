<!-- A form field for a Game's Tags, by name: pick existing ones, or type a new name and press enter. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { isSameName } from '@/lib/utils/names'

interface Props {
  /** The names of the Tags in use, in the order to offer them. */
  existingTags: string[]
}

const props = defineProps<Props>()

const picked = defineModel<string[]>({ required: true })

const searchTerm = ref('')
const typedName = computed(() => searchTerm.value.trim())
/** The Tag that the typed name already stands for, if any. */
const pickedMatch = computed(() => picked.value.find(name => isSameName(name, typedName.value)))
const existingMatch = computed(() => props.existingTags.find(name => isSameName(name, typedName.value)))

// The menu's first row is always what enter does with the typed name (its "create item"),
// so a Tag with exactly that name is left out of the rows below it.
const suggestions = computed(() => {
  const search = typedName.value.toLowerCase()
  return props.existingTags.filter(name =>
    name !== existingMatch.value
    && name.toLowerCase().includes(search)
    && !picked.value.some(pickedName => isSameName(pickedName, name)))
})

// The open list always has a highlighted row, which enter picks. Close it once the typed name
// is gone, so pressing enter again doesn't pick a Tag nobody asked for.
const open = ref(false)
watch(typedName, (name) => {
  if (name === '')
    open.value = false
})

/** Picks the Tag with the typed name, if there is one; the form calls this when saving. */
function pickTypedName(): void {
  if (typedName.value !== '' && !pickedMatch.value)
    picked.value = [...picked.value, existingMatch.value ?? typedName.value]
  searchTerm.value = ''
}

/**
 * While the list is closed, enter only picks a name left in the field. By itself it would pick
 * the highlighted row while the list fades out, and submit the form once it's gone.
 */
function onEnter(event: KeyboardEvent): void {
  if (!open.value && event.target instanceof HTMLInputElement) {
    event.preventDefault()
    event.stopPropagation()
    pickTypedName()
  }
}

defineExpose({ pickTypedName })
</script>

<template>
  <div @keydown.enter.capture="onEnter">
    <UInputMenu
      v-model="picked"
      v-model:search-term="searchTerm"
      v-model:open="open"
      open-on-click
      :reset-search-term-on-blur="false"
      multiple
      ignore-filter
      :items="suggestions"
      :create-item="typedName !== '' && { position: 'top', when: 'always' }"
      size="xl"
      variant="none"
      class="w-full"
      :ui="{
        base: 'min-h-15 rounded-2xl bg-card py-3 ps-3 ring-2 ring-transparent focus-within:ring-yours',
        tagsItem: 'gap-1 rounded-xl bg-raised py-1.5 ps-3 pe-1.5 text-base font-semibold text-text',
        tagsItemDelete: 'grid size-6 place-items-center text-muted hover:bg-card hover:text-text',
        content: 'rounded-2xl bg-raised ring-0',
        item: 'px-3 py-2.5 text-base before:rounded-xl data-highlighted:not-data-disabled:before:bg-card',
        empty: 'text-base',
      }"
      @create="pickTypedName"
    >
      <template #tags-item-text="{ item }">
        <span data-testid="picked-tag">{{ item }}</span>
      </template>
      <template #tags-item-delete>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          class="size-4"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
        >
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </template>
      <template #create-item-label>
        <template v-if="pickedMatch">
          {{ pickedMatch }} is already added
        </template>
        <template v-else>
          {{ existingMatch ?? `Create "${typedName}"` }}
        </template>
      </template>
      <template #empty>
        {{ existingTags.length > 0 ? 'No more Tags. Type a name to create one.' : 'No Tags yet. Type a name to create one.' }}
      </template>
      <template #trailing>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          class="size-6 text-muted"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </template>
    </UInputMenu>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useItemSheet } from '@/composables/use-item-sheet'
import { useStayWhileRunning } from '@/composables/use-stay-while-running'

interface Props {
  id: number
  name: string
  label: string
  warning?: string
  deleteItem: (id: number) => Promise<unknown>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  deleted: []
}>()

const deleting = ref(false)
// Deleting changes what the warning is about, while the sheet still shows it.
const shownWarning = computed<string | undefined>((previous) => {
  if (deleting.value)
    return previous

  return props.warning
})
const item = computed(() => ({ id: props.id, name: props.name, deleteWarning: shownWarning.value }))
const { item: itemToDelete, isOpenInUrl, open, close } = useItemSheet(computed(() => [item.value]))
const deleted = ref(false)

const onDelete = useStayWhileRunning(async () => {
  deleting.value = true
  try {
    await props.deleteItem(props.id)
    deleted.value = true
  }
  catch (error) {
    deleting.value = false
    throw error
  }
})

// Leaving goes back in the history, so the sheet's own entry has to be gone first.
watch(() => deleted.value && !isOpenInUrl.value, (mayLeave) => {
  if (mayLeave)
    emit('deleted')
})
</script>

<template>
  <div>
    <BaseActionButton
      kind="danger"
      icon="i-lucide-trash-2"
      class="justify-center gap-3"
      @click="open(item)"
    >
      {{ label }}
    </BaseActionButton>
    <BaseActionsSheet
      :item="itemToDelete"
      :delete-label="label"
      delete-failed-message="Couldn't delete it. Try again."
      :delete-item="onDelete"
      @close="close"
    />
  </div>
</template>

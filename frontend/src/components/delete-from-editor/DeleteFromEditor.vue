<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useQuickActions } from '@/composables/use-quick-actions'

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

const item = computed(() => ({ id: props.id, name: props.name, deleteWarning: props.warning }))
const { item: itemToDelete, isOpenInUrl, open, close } = useQuickActions(computed(() => [item.value]))
const deleted = ref(false)

async function onDelete(): Promise<void> {
  await props.deleteItem(props.id)
  deleted.value = true
}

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

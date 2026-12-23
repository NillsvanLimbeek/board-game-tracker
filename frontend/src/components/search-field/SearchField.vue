<script setup lang="ts">
import { useTemplateRef } from 'vue'

const emit = defineEmits<{
  cancel: []
}>()

const text = defineModel<string>({ required: true })

const input = useTemplateRef('input')

defineExpose({
  focus: () => input.value?.inputRef?.focus(),
})
</script>

<template>
  <div class="flex items-center gap-2">
    <UInput
      ref="input"
      v-model="text"
      aria-label="Search games"
      placeholder="Search games"
      icon="i-lucide-search"
      autocomplete="off"
      enterkeyhint="search"
      color="neutral"
      variant="none"
      class="min-w-0 flex-1"
      :ui="{
        base: 'rounded-2xl bg-card py-4 ps-13 text-lg font-semibold ring-2 ring-yours placeholder:text-muted',
        leading: 'ps-4',
        leadingIcon: 'size-6 text-yours',
      }"
    />
    <UButton
      color="neutral"
      variant="ghost"
      class="-mr-3 shrink-0 rounded-xl px-3 py-3 text-base font-semibold text-text hover:bg-card"
      @click="emit('cancel')"
    >
      Cancel
    </UButton>
  </div>
</template>

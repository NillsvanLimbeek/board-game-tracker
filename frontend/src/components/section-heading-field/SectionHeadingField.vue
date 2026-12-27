<script setup lang="ts">
import { useTemplateRef } from 'vue'

interface Props {
  autofocus: boolean
}

defineProps<Props>()

const heading = defineModel<string>({ required: true })

const input = useTemplateRef('input')

defineExpose({
  focus: () => input.value?.inputRef?.focus(),
})
</script>

<template>
  <UFormField
    name="heading"
    eager-validation
  >
    <template #label>
      Heading
      <span class="ml-1.5 rounded-md bg-yours px-2 py-0.5 tracking-normal text-bg normal-case">Required</span>
    </template>
    <UInput
      ref="input"
      v-model="heading"
      :autofocus="autofocus"
      aria-required="true"
      autocomplete="off"
      placeholder="e.g. Battle"
      size="xl"
      variant="none"
      :ui="{ base: 'font-semibold' }"
      class="w-full scroll-mt-32"
    />
    <template #error="{ error }">
      <span
        v-if="error"
        class="flex items-center gap-2"
      >
        <UIcon
          name="i-lucide-circle-alert"
          class="size-5 shrink-0"
        />
        {{ error }}
      </span>
    </template>
  </UFormField>
</template>

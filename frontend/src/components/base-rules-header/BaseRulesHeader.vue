<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { useOnScroll } from '@/composables/use-on-scroll'

interface Props {
  overline: string
  title: string
  subtitle: string
}

defineProps<Props>()

const emit = defineEmits<{
  back: []
}>()

defineSlots<{
  actions?: (props: { titleIsHidden: boolean }) => unknown
  icon?: () => unknown
}>()

const bar = useTemplateRef<HTMLElement>('bar')
const titleElement = useTemplateRef<HTMLElement>('titleElement')
const titleIsHidden = ref(false)

useOnScroll(() => {
  if (bar.value && titleElement.value)
    titleIsHidden.value = titleElement.value.getBoundingClientRect().bottom < bar.value.getBoundingClientRect().bottom
})
</script>

<template>
  <div
    ref="bar"
    class="@container sticky top-0 z-10 flex h-rules-bar items-end gap-3 bg-bg px-5 pb-3"
  >
    <BaseIconButton
      aria-label="Back"
      icon="i-lucide-chevron-left"
      @click="emit('back')"
    />
    <p
      data-testid="compact-title"
      aria-hidden="true"
      class="min-w-0 flex-1 truncate font-display text-xl/12 transition-opacity"
      :class="{ 'invisible opacity-0': !titleIsHidden }"
    >
      {{ title }}
    </p>
    <slot
      name="actions"
      :title-is-hidden="titleIsHidden"
    />
  </div>
  <header class="px-5 pt-1 pb-4">
    <p class="label wrap-break-word text-muted">
      {{ overline }}
    </p>
    <div class="flex items-center gap-3">
      <slot name="icon" />
      <h1
        ref="titleElement"
        class="display min-w-0 wrap-break-word"
      >
        {{ title }}
      </h1>
    </div>
    <p class="text-base text-muted">
      {{ subtitle }}
    </p>
  </header>
</template>

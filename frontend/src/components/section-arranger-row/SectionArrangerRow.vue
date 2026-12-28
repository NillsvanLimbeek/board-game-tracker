<script setup lang="ts">
import type { Section } from 'contracts'
import { computed } from 'vue'
import { sectionContentsLabel } from '@/lib/utils/sections'

interface Props {
  section: Section
  dragged: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  move: [step: -1 | 1, handle: HTMLElement]
}>()

const contents = computed(() => sectionContentsLabel(props.section))
</script>

<template>
  <li
    class="group rounded-2xl outline-2 -outline-offset-2 outline-dashed [&.is-lifted]:opacity-100! [&.is-lifted]:outline-none"
    :class="{
      'bg-game/10 outline-game': dragged,
      'outline-transparent': !dragged,
    }"
  >
    <div
      class="flex min-h-18 items-center rounded-2xl bg-card pr-5 group-[.is-lifted]:-rotate-2 group-[.is-lifted]:bg-raised group-[.is-lifted]:shadow-2xl group-[.is-lifted]:ring-2 group-[.is-lifted]:ring-game"
      :class="{ 'opacity-0': dragged }"
    >
      <button
        type="button"
        data-handle
        :aria-label="`Move ${section.heading}`"
        class="grid w-14 shrink-0 cursor-grab touch-none place-items-center self-stretch rounded-2xl text-muted select-none group-[.is-lifted]:text-game"
        @keydown.up.prevent="emit('move', -1, $event.currentTarget as HTMLElement)"
        @keydown.down.prevent="emit('move', 1, $event.currentTarget as HTMLElement)"
      >
        <UIcon
          name="i-lucide-grip-vertical"
          class="size-6"
        />
      </button>
      <div class="min-w-0 flex-1 py-3">
        <p
          data-testid="section-heading"
          class="font-medium wrap-break-word"
        >
          {{ section.heading }}
        </p>
        <p
          data-testid="section-contents"
          class="text-sm text-muted group-[.is-lifted]:hidden"
        >
          {{ contents }}
        </p>
        <p
          data-position
          class="hidden text-sm text-muted group-[.is-lifted]:block"
        />
      </div>
    </div>
  </li>
</template>

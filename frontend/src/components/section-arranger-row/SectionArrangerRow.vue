<script setup lang="ts">
import type { Expansion, Section } from 'contracts'
import { computed } from 'vue'
import { countLabel } from '@/lib/utils/counts'
import { expansionsOffLabel } from '@/lib/utils/expansions'
import { sectionContentsLabel } from '@/lib/utils/sections'

interface Props {
  section: Section
  expansion?: Expansion
  houseRuleCount: number
  dragged: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  move: [step: -1 | 1, handle: HTMLElement]
  edit: []
  delete: []
}>()

const hidden = computed(() => props.expansion?.active === false)

const textLabel = computed(() => {
  if (props.expansion && hidden.value)
    return `Hidden · ${expansionsOffLabel([props.expansion])}`

  return sectionContentsLabel(props.section)
})

const contents = computed(() => {
  if (props.houseRuleCount === 0)
    return textLabel.value

  return `${textLabel.value} · ${countLabel(props.houseRuleCount, 'house rule')}`
})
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
      class="flex min-h-18 items-center rounded-2xl bg-card pr-3 group-[.is-lifted]:-rotate-2 group-[.is-lifted]:opacity-100 group-[.is-lifted]:bg-raised group-[.is-lifted]:shadow-2xl group-[.is-lifted]:ring-2 group-[.is-lifted]:ring-game"
      :class="{
        'opacity-0': dragged,
        'opacity-50': hidden && !dragged,
      }"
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
        <div class="flex items-center gap-3">
          <p
            data-testid="section-heading"
            class="min-w-0 flex-1 font-medium wrap-break-word"
          >
            {{ section.heading }}
          </p>
          <BasePill
            v-if="expansion && !hidden"
            kind="expansion"
            :label="expansion.name"
            class="max-w-1/2"
          />
        </div>
        <p
          data-testid="section-contents"
          class="text-sm wrap-break-word text-muted group-[.is-lifted]:hidden"
        >
          <UIcon
            v-if="hidden"
            name="i-lucide-eye-off"
            class="mr-1 inline-block size-4 align-text-bottom"
          />
          {{ contents }}
        </p>
        <p
          data-position
          class="hidden text-sm text-muted group-[.is-lifted]:block"
        />
      </div>
      <BaseIconButton
        ghost
        :aria-label="`Edit ${section.heading}`"
        icon="i-lucide-pencil"
        class="ml-2 group-[.is-lifted]:invisible"
        @click="emit('edit')"
      />
      <BaseIconButton
        ghost
        danger
        :aria-label="`Delete ${section.heading}`"
        icon="i-lucide-trash-2"
        class="ml-1 group-[.is-lifted]:invisible"
        @click="emit('delete')"
      />
    </div>
  </li>
</template>

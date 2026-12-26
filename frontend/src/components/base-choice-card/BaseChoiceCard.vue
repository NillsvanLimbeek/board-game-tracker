<script setup lang="ts">
interface Props {
  icon: string
  title: string
  highlighted?: boolean
}

defineProps<Props>()
</script>

<template>
  <UButton
    color="neutral"
    variant="link"
    class="block w-full rounded-3xl border-2 p-5 text-left font-normal text-text hover:text-text active:text-text disabled:opacity-60"
    :class="{
      'border-game bg-game-tint': highlighted,
      'border-card bg-card': !highlighted,
    }"
  >
    <span
      class="mb-2 flex items-center gap-3 font-display text-xl"
      :class="{
        '*:data-icon:text-game': highlighted,
        '*:data-icon:text-muted': !highlighted,
      }"
    >
      <UIcon
        data-icon
        :name="icon"
        class="size-6"
      />
      {{ title }}
      <UIcon
        data-icon
        name="i-lucide-chevron-right"
        class="ml-auto size-6"
      />
    </span>
    <slot />
  </UButton>
</template>

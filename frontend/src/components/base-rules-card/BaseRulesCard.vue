<script setup lang="ts">
interface Props {
  to: string
  icon: string
  iconClass?: string
  title: string
  description: string
  descriptionClass?: string
  chevron?: boolean
}

defineProps<Props>()
</script>

<template>
  <RouterLink
    :to="to"
    class="flex items-center gap-4 rounded-3xl border-2 p-5"
  >
    <UIcon
      :name="icon"
      class="size-8 shrink-0"
      :class="iconClass"
    />
    <span class="min-w-0 flex-1">
      <span class="block font-display text-2xl leading-tight">{{ title }}</span>
      <span
        class="block text-base"
        :class="descriptionClass"
      >{{ description }}</span>
    </span>
    <UIcon
      v-if="chevron"
      name="i-lucide-chevron-right"
      class="size-6 shrink-0"
    />
  </RouterLink>
</template>

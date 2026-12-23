<script setup lang="ts">
interface Props {
  icon: string
  iconClass?: string
}

const { iconClass = 'text-yours' } = defineProps<Props>()
</script>

<template>
  <div class="flex flex-col items-center pt-16 text-center">
    <UIcon
      :name="icon"
      class="size-28"
      :class="iconClass"
    />
    <h2 class="section mt-8">
      <slot name="title" />
    </h2>
    <slot />
  </div>
</template>

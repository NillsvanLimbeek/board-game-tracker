<script setup lang="ts">
interface Props {
  icon?: string
  iconClass?: string
}

const { iconClass = 'text-yours' } = defineProps<Props>()
</script>

<template>
  <div class="flex flex-col items-center pt-16 text-center">
    <slot name="illustration">
      <UIcon
        v-if="icon"
        :name="icon"
        class="size-28"
        :class="iconClass"
      />
    </slot>
    <h2 class="section mt-8">
      <slot name="title" />
    </h2>
    <slot />
  </div>
</template>

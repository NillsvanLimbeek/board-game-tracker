<script setup lang="ts">
interface Props {
  label?: string
  align: 'start' | 'center'
}

defineProps<Props>()
</script>

<template>
  <div
    class="flex gap-3"
    :class="{
      'items-start': align === 'start',
      'items-center': align === 'center',
    }"
  >
    <div class="min-w-0 flex-1 wrap-break-word">
      <slot />
    </div>
    <BasePill
      v-if="label"
      kind="expansion"
      :label="label"
      class="max-w-1/2"
      :class="{ 'mt-1': align === 'start' }"
    />
  </div>
</template>

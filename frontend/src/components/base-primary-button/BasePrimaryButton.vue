<script setup lang="ts">
import type { ButtonSlots } from '@nuxt/ui'

const slots = defineSlots<ButtonSlots>()
</script>

<template>
  <UButton
    size="xl"
    color="neutral"
    class="rounded-2xl bg-yours py-4 font-display text-xl text-bg hover:bg-house active:bg-house disabled:bg-yours aria-disabled:bg-yours"
  >
    <template
      v-for="(_, name) in slots"
      :key="name"
      #[name]="slotProps"
    >
      <slot
        :name="name"
        v-bind="slotProps"
      />
    </template>
  </UButton>
</template>

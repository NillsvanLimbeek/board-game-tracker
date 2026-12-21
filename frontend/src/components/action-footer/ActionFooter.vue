<!--
  The yellow full-width action stuck to the bottom of a full-screen page. Attributes
  (label, type, @click) and the default slot go to the button; the `above` slot sits above it.
-->
<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})
</script>

<template>
  <footer class="sticky bottom-0 border-t border-raised bg-bg px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
    <slot name="above" />
    <UButton
      v-bind="$attrs"
      block
      size="xl"
      color="neutral"
      class="justify-center rounded-2xl bg-yours py-4 font-display text-xl text-bg hover:bg-house"
    >
      <!-- One flex item, so text and inline spans in the label aren't spaced apart by the button's gap. -->
      <span><slot /></span>
    </UButton>
  </footer>
</template>

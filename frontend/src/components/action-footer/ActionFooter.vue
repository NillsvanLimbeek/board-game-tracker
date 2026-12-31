<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})
</script>

<template>
  <footer
    data-bottom-bar
    class="sticky bottom-0 border-t border-raised bg-bg px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
  >
    <slot name="above" />
    <BasePrimaryButton
      v-bind="$attrs"
      block
      class="justify-center"
    >
      <span><slot /></span>
    </BasePrimaryButton>
  </footer>
</template>

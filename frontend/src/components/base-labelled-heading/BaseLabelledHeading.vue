<script setup lang="ts">
interface Props {
  label?: string
  align: 'start' | 'center'
}

defineProps<Props>()
</script>

<template>
  <div class="@container">
    <!-- The label only sits beside the heading when no word of either has to break. -->
    <div
      class="flex flex-wrap gap-x-3"
      :class="{
        'items-start': align === 'start',
        'items-center gap-y-1': align === 'center',
      }"
    >
      <div class="max-w-full grow basis-[calc(50%-0.75rem)] wrap-break-word">
        <slot />
      </div>
      <div
        v-if="label"
        class="flex max-w-1/2 min-w-min"
        :class="{ 'mt-1': align === 'start' }"
      >
        <!-- A percentage wouldn't limit the wrapper's min-content, so a name of one long word couldn't wrap. -->
        <div class="flex max-w-[100cqw]">
          <BasePill
            kind="expansion"
            :label="label"
          />
        </div>
      </div>
    </div>
  </div>
</template>

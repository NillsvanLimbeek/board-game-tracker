<script setup lang="ts">
import { newHouseRulePath } from '@/lib/utils/page-paths'

interface Props {
  gameId: number
}

defineProps<Props>()
</script>

<template>
  <BaseNotice>
    <template #illustration>
      <!-- eslint-disable-next-line vue/no-restricted-html-elements -->
      <svg
        aria-hidden="true"
        viewBox="0 0 120 108"
        class="w-32 drop-shadow-xl"
      >
        <g transform="rotate(-5 60 56)">
          <path
            d="M10 14h84a16 16 0 0 1 16 16v54a16 16 0 0 1-16 16H26a16 16 0 0 1-16-16z"
            class="fill-house"
          />
          <path
            d="M30 42h62M30 57h46M30 72h54"
            stroke-width="6"
            stroke-linecap="round"
            class="stroke-bg/25"
          />
          <path
            d="M44 4h42v17H44z"
            class="fill-text/50"
          />
        </g>
      </svg>
    </template>
    <template #title>
      No house rules yet
    </template>
    <p class="mt-3 max-w-76 text-muted">
      House rules are the changes your table makes to the game. Link one to a section and it shows up in yellow, right under that section.
    </p>
    <BasePrimaryButton
      label="Add your first rule"
      :to="newHouseRulePath(gameId)"
      icon="i-lucide-plus"
      class="mt-6 gap-3 px-7 shadow-[0_8px_32px_-4px] shadow-yours/40"
    />
    <p class="mt-5 text-sm text-muted">
      For example: "Skip flavour text we've already read."
    </p>
  </BaseNotice>
</template>

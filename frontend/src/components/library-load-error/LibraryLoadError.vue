<script setup lang="ts">
import { computed } from 'vue'
import { ApiError } from '@/api/client'

interface Props {
  error: Error
}

const props = defineProps<Props>()

const emit = defineEmits<{
  retry: []
}>()

const failure = computed(() => props.error instanceof ApiError
  ? `GET /api/games · ${props.error.status}`
  : props.error.name)
</script>

<template>
  <div
    role="alert"
    data-testid="library-load-error"
    class="flex flex-col items-center pt-16 text-center"
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 166 114"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="w-40"
    >
      <rect
        y="104"
        width="166"
        height="9"
        rx="4.5"
        class="fill-raised"
      />
      <path
        d="M36 44V91a11 11 0 0 0 11 11h73a11 11 0 0 0 11-11V42q0-10-10-12"
        stroke-width="4"
        class="fill-card stroke-stamp"
      />
      <path
        d="M36 44 20 10l94-6 15 26"
        stroke-width="4"
        class="fill-raised stroke-stamp"
      />
      <path
        d="m72 58 23 23m0-23L72 81"
        stroke-width="6"
        class="stroke-stamp"
      />
      <rect
        x="115"
        y="74"
        width="32"
        height="32"
        rx="8"
        transform="rotate(22 131 90)"
        class="fill-yours"
      />
      <g class="fill-bg">
        <circle
          cx="126"
          cy="84"
          r="3.5"
        />
        <circle
          cx="135"
          cy="95"
          r="3.5"
        />
      </g>
    </svg>

    <h2 class="section mt-8">
      Couldn't load your <span class="capitalize">library</span>
    </h2>

    <UButton
      label="Try again"
      size="xl"
      color="neutral"
      class="mt-6 rounded-2xl bg-yours px-8 py-4 font-display text-xl text-bg hover:bg-house"
      @click="emit('retry')"
    />

    <section class="mt-5 w-full rounded-2xl bg-card p-4 text-left">
      <h3 class="font-semibold">
        Details for future me
      </h3>
      <div
        data-testid="error-details"
        class="mt-3 font-mono text-sm wrap-break-word text-muted"
      >
        <p>{{ failure }}</p>
        <p>{{ error.message }}</p>
      </div>
    </section>
  </div>
</template>

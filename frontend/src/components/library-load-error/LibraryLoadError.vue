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
    <UIcon
      name="i-lucide-package-x"
      class="size-28 text-stamp"
    />

    <h2 class="section mt-8">
      Couldn't load your <span class="capitalize">library</span>
    </h2>

    <BasePrimaryButton
      label="Try again"
      class="mt-6 px-8"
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

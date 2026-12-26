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

const failure = computed(() => {
  if (props.error instanceof ApiError)
    return `GET /api/games · ${props.error.status}`

  return props.error.name
})
</script>

<template>
  <BaseNotice
    role="alert"
    data-testid="library-load-error"
    icon="i-lucide-package-x"
    icon-class="text-stamp"
  >
    <template #title>
      Couldn't load your <span class="capitalize">library</span>
    </template>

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
  </BaseNotice>
</template>

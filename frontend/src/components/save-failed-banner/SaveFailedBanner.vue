<template>
  <div
    role="alert"
    class="flex items-center gap-4 rounded-3xl border-2 border-stamp bg-[color-mix(in_srgb,var(--color-stamp)_10%,var(--color-bg))] py-3 pr-3 pl-5"
  >
    <UIcon
      name="i-lucide-circle-alert"
      class="size-6 shrink-0 text-stamp"
    />
    <p class="min-w-0 flex-1 text-base">
      <strong class="font-bold">Couldn't save.</strong> Your text is still here.
    </p>
    <BaseCompactButton
      type="submit"
      label="Try again"
      color="stamp"
    />
  </div>
</template>

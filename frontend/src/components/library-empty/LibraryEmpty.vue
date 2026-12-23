<template>
  <section
    data-testid="library-empty"
    class="flex flex-col items-center pt-20 text-center"
  >
    <UIcon
      name="i-lucide-package-open"
      class="size-28 text-yours"
    />

    <h2 class="section mt-8">
      Your <span class="capitalize">library</span> is empty
    </h2>
    <p class="mt-3 max-w-72 text-muted">
      Add tonight's game. A name is all it takes to start.
    </p>
    <BasePrimaryButton
      label="Add a game"
      to="/games/new"
      icon="i-lucide-plus"
      class="mt-8 gap-3 px-8 shadow-[0_8px_32px_-4px] shadow-yours/40"
    />
  </section>
</template>

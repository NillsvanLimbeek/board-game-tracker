<template>
  <div
    aria-busy="true"
    class="flex flex-col gap-3"
  >
    <span class="sr-only">Loading games</span>
    <GameRowSkeleton name-length="medium" />
    <GameRowSkeleton name-length="short" />
    <GameRowSkeleton name-length="long" />
  </div>
</template>

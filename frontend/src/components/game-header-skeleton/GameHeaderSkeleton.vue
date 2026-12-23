<!-- A placeholder the size of the GameHeader, while the Games are loading. -->
<template>
  <div
    data-testid="game-header-skeleton"
    aria-busy="true"
    class="border-b-2 border-raised bg-card px-5 pt-24 pb-6 *:rounded-xl *:bg-raised"
  >
    <!-- Clipped to nothing by sr-only, so it doesn't show as a bar. -->
    <span class="sr-only">Loading the Game</span>
    <div class="mb-2 h-6 w-24" />
    <div class="h-11 w-3/5" />
    <div class="mt-2 h-6 w-28" />
  </div>
</template>

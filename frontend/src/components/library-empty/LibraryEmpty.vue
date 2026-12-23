<template>
  <section
    data-testid="library-empty"
    class="flex flex-col items-center pt-20 text-center"
  >
    <svg
      viewBox="0 0 188 104"
      aria-hidden="true"
      class="w-47"
    >
      <g class="fill-raised">
        <rect
          y="44"
          width="188"
          height="8"
          rx="4"
        />
        <rect
          y="96"
          width="188"
          height="8"
          rx="4"
        />
      </g>
      <g
        class="fill-none stroke-muted/30"
        stroke-width="4"
        stroke-dasharray="6 5"
      >
        <rect
          x="29"
          y="58"
          width="28"
          height="40"
          rx="6"
        />
        <rect
          x="69"
          y="58"
          width="28"
          height="40"
          rx="6"
        />
      </g>
      <g class="fill-yours">
        <circle
          cx="142"
          cy="60"
          r="8"
        />
        <path d="M134 98V76a8 8 0 0 1 16 0v22z" />
      </g>
      <g transform="rotate(12 129 21)">
        <rect
          x="112"
          y="4"
          width="34"
          height="34"
          rx="8"
          class="fill-tile-orange"
        />
        <g class="fill-bg">
          <circle
            cx="122"
            cy="17"
            r="3.5"
          />
          <circle
            cx="136"
            cy="25"
            r="3.5"
          />
        </g>
      </g>
    </svg>

    <h2 class="section mt-8">
      Your <span class="capitalize">library</span> is empty
    </h2>
    <p class="mt-3 max-w-72 text-muted">
      Add tonight's game. A name is all it takes to start.
    </p>
    <UButton
      label="Add a game"
      to="/games/new"
      icon="i-lucide-plus"
      size="xl"
      color="neutral"
      class="mt-8 gap-3 rounded-2xl bg-yours px-8 py-4 font-display text-xl text-bg shadow-[0_8px_32px_-4px] shadow-yours/40 hover:bg-house"
    />
  </section>
</template>

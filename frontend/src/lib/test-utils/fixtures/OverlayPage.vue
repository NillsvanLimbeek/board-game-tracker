<template>
  <h1 data-testid="page">
    Page
  </h1>
  <UModal
    open
    title="Test modal"
  >
    <template #body>
      <p data-testid="modal-body">
        Inside the modal
      </p>
    </template>
  </UModal>
</template>

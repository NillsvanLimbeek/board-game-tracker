export {}

// components.d.ts lists only what the app uses; these are used by fixtures alone.
declare module 'vue' {
  export interface GlobalComponents {
    UModal: typeof import('@nuxt/ui/components/Modal.vue')['default']
  }
}

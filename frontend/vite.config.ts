import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { cloudflare } from '@cloudflare/vite-plugin'
import ui from '@nuxt/ui/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import VueRouter from 'vue-router/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // must be placed before vue()
    VueRouter({
      routesFolder: 'src/pages',
      dts: 'typed-router.d.ts',
      caseSensitive: true,
    }),
    vue(),
    ui({
      // components.d.ts and auto-imports.d.ts describe the app. Under Vitest they'd
      // also pick up test-only components (and a build would then drop them again).
      dts: !process.env.VITEST,
      // Bundle the icons that the templates name, so they show without a connection (ADR 0005)
      // instead of being fetched from the Iconify API. Nuxt UI's default icons (a chevron, the
      // loading spinner) are bundled either way, as long as @iconify-json/lucide is installed.
      icon: {
        clientBundle: { scan: true },
      },
      ui: {
        // The app renders in a phone-width column (see App.vue). Size the modal
        // against that column instead of the window, so it isn't clipped on desktop.
        modal: {
          variants: {
            fullscreen: {
              false: { content: 'w-[calc(100%-2rem)]' },
            },
          },
        },
      },
    }),
    vueDevTools(),
    // The Worker lives in ../backend; this plugin runs it alongside the SPA in dev
    // and builds both into a single deployable Worker.
    cloudflare({
      configPath: '../backend/wrangler.jsonc',
      // Share the local D1 database with wrangler and drizzle-kit run from ../backend.
      persistState: { path: '../backend/.wrangler/state' },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})

import type { ConfigEnv } from 'vite'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { cloudflare } from '@cloudflare/vite-plugin'
import ui from '@nuxt/ui/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import VueRouter from 'vue-router/vite'

// Set by the e2e tests and the verify-board-game-tracker skill, whose servers have
// their own database and can run beside `pnpm dev`.
const ownStateDir = process.env.LOCAL_STATE_DIR

// A build rewrites the generated types in steps, so a type check beside an e2e run could find
// components or routes missing.
function isE2eBuild(command: ConfigEnv['command']): boolean {
  return command === 'build' && !!ownStateDir
}

export default defineConfig(({ command }) => ({
  // Two servers sharing a cache could rebuild dependencies under each other.
  cacheDir: ownStateDir
    ? 'node_modules/.vite-own-state'
    : 'node_modules/.vite',
  plugins: [
    // must be placed before vue()
    VueRouter({
      // Its default is the working directory, which is the repo root for `pnpm test:unit`.
      root: fileURLToPath(new URL('./', import.meta.url)),
      routesFolder: 'src/pages',
      dts: !isE2eBuild(command) && 'typed-router.d.ts',
      caseSensitive: true,
    }),
    vue(),
    ui({
      // components.d.ts and auto-imports.d.ts describe the app. Under Vitest they'd
      // also pick up test-only components (and a build would then drop them again).
      dts: !process.env.VITEST && !isE2eBuild(command),
      // Bundle the icons that the templates name, so they show without a connection (ADR 0005)
      // instead of being fetched from the Iconify API. Nuxt UI's default icons (a chevron, the
      // loading spinner) are bundled either way, as long as @iconify-json/lucide is installed.
      icon: {
        clientBundle: { scan: true },
      },
      ui: {
        formField: {
          slots: { label: 'label text-muted' },
        },
        input: {
          // A compound variant, because the padding of a plain one loses to that of the input's size.
          compoundVariants: [
            {
              variant: 'none',
              class: { base: 'rounded-2xl bg-card py-4 ring-2 ring-transparent focus-visible:ring-yours aria-invalid:ring-error' },
            },
          ],
        },
        // The app renders in a phone-width column (ADR 0009). Size the modal
        // against that column instead of the window, so it isn't clipped on desktop.
        modal: {
          variants: {
            fullscreen: {
              false: { content: 'w-[calc(100%-2rem)]' },
            },
          },
        },
        toast: {
          slots: {
            root: 'gap-3 rounded-3xl py-2 pr-2 pl-5 shadow-xl ring-2',
            title: 'py-2 text-base font-normal wrap-break-word',
            icon: 'size-6',
            close: 'size-11 justify-center text-muted',
          },
          variants: {
            orientation: {
              vertical: { root: 'items-center' },
            },
            color: {
              error: {
                root: 'bg-[color-mix(in_srgb,var(--color-stamp)_10%,var(--color-bg))] ring-stamp',
                icon: 'text-stamp',
              },
            },
          },
        },
        toaster: {
          slots: {
            // Its default width at `sm:` follows the window (ADR 0009).
            viewport: 'w-[calc(100%-2.5rem)] sm:w-[calc(100%-2.5rem)]',
          },
          compoundVariants: [
            {
              position: 'bottom-center',
              // Above whatever a page marks with `data-bottom-bar`. The highest is BottomBar's raised search button.
              class: { viewport: 'bottom-[max(1rem,env(safe-area-inset-bottom))] in-[[data-app-column]:has([data-bottom-bar])]:bottom-[calc(7.5rem+env(safe-area-inset-bottom))]' },
            },
          ],
        },
      },
    }),
    vueDevTools(),
    // The Worker lives in ../backend; this plugin runs it alongside the SPA in dev
    // and builds both into a single deployable Worker.
    // Left out of the unit tests: it opens a debug port, which clashes with a dev server.
    !process.env.VITEST && cloudflare({
      configPath: '../backend/wrangler.jsonc',
      // Share the local D1 database with wrangler and drizzle-kit run from ../backend.
      persistState: { path: `../backend/${ownStateDir ?? '.wrangler/state'}` },
      // Servers that start at the same moment can pick the same debug port, and then crash.
      inspectorPort: ownStateDir ? false : undefined,
    }),
  ],
  optimizeDeps: {
    // Nuxt UI leaves its own Tiptap out of pre-bundling. Ours has to match, or the editor gets two copies of it.
    exclude: ['@tiptap/extension-bold', '@tiptap/extension-italic', '@tiptap/extension-list'],
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}))

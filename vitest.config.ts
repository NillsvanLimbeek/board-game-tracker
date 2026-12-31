import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      'frontend',
      {
        test: {
          name: 'eslint-rules',
          include: ['eslint-rules/**/*.spec.ts'],
        },
      },
    ],
  },
})

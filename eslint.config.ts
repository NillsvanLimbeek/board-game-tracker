import antfu from '@antfu/eslint-config'
import pluginOxlint from 'eslint-plugin-oxlint'
import pluginPlaywright from 'eslint-plugin-playwright'

export default antfu(
  {
    vue: true,
    typescript: true,
    ignores: [
      'frontend/typed-router.d.ts',
      'frontend/auto-imports.d.ts',
      'frontend/components.d.ts',
      'backend/worker-configuration.d.ts',
    ],
  },
  {
    ...pluginPlaywright.configs['flat/recommended'],
    files: ['frontend/e2e/**/*.{test,spec}.{js,ts,jsx,tsx}'],
  },
  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),
)

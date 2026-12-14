import antfu from '@antfu/eslint-config'
import pluginOxlint from 'eslint-plugin-oxlint'
import pluginPlaywright from 'eslint-plugin-playwright'

export default antfu(
  {
    vue: true,
    typescript: true,
    ignores: ['typed-router.d.ts', 'auto-imports.d.ts', 'components.d.ts'],
  },
  {
    ...pluginPlaywright.configs['flat/recommended'],
    files: ['e2e/**/*.{test,spec}.{js,ts,jsx,tsx}'],
  },
  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),
)

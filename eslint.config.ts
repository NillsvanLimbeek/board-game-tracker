import antfu from '@antfu/eslint-config'
import pluginPlaywright from 'eslint-plugin-playwright'
import { standards } from './eslint-rules'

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
    rules: {
      'vue/max-attributes-per-line': 'error',
      'ts/explicit-function-return-type': [
        'error',
        { allowExpressions: true },
      ],
    },
  },
  {
    files: ['**/*.{ts,vue}'],
    plugins: { standards },
    rules: { 'standards/no-interface-comments': 'error' },
  },
  {
    files: ['**/*.{ts,vue}'],
    ignores: ['**/*.config.ts'],
    rules: { 'no-ternary': 'error' },
  },
  {
    files: ['frontend/{src,e2e}/**/*.spec.ts'],
    rules: { 'standards/spec-only-tests': 'error' },
  },
  {
    files: ['frontend/src/components/**/*.vue'],
    rules: { 'standards/component-folder': 'error' },
  },
  {
    files: ['frontend/src/**/*.vue'],
    rules: {
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/no-restricted-html-elements': [
        'error',
        {
          element: 'svg',
          message: 'Draw icons with UIcon. For an illustration, disable this rule on the line (CODING_STANDARDS.md, "Icons come from Lucide").',
        },
      ],
      // Setting this rule replaces antfu's list, so its two entries are repeated here.
      'no-restricted-syntax': [
        'error',
        'TSEnumDeclaration[const=true]',
        'TSExportAssignment',
        {
          selector: 'CallExpression[callee.name="defineProps"] TSTypeParameterInstantiation > :not(TSTypeReference[typeName.name="Props"])',
          message: 'Declare the props as an interface named Props (CODING_STANDARDS.md, "Props are a named interface").',
        },
      ],
    },
  },
  {
    ...pluginPlaywright.configs['flat/recommended'],
    files: ['frontend/e2e/**/*.{test,spec}.{js,ts,jsx,tsx}'],
  },
)

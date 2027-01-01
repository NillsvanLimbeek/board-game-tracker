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
    rules: {
      'standards/no-interface-comments': 'error',
      'standards/constant-name': 'error',
      'standards/schema-name': 'error',
      'ts/naming-convention': [
        'error',
        {
          selector: 'typeLike',
          format: ['PascalCase'],
        },
        {
          selector: 'function',
          format: ['camelCase'],
        },
        {
          selector: 'variable',
          format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
        },
        {
          selector: ['variable', 'parameter'],
          modifiers: ['destructured'],
          format: null,
        },
        {
          selector: 'parameter',
          format: ['camelCase'],
          leadingUnderscore: 'allow',
        },
      ],
    },
  },
  {
    files: ['**/*.ts'],
    ignores: ['frontend/src/{components,pages}/**', 'frontend/src/App.spec.ts'],
    rules: {
      'unicorn/filename-case': [
        'error',
        { case: 'kebabCase' },
      ],
    },
  },
  {
    files: [
      'frontend/src/components/**/*.{vue,spec.ts}',
      'frontend/src/lib/test-utils/fixtures/**/*.vue',
    ],
    rules: {
      'unicorn/filename-case': [
        'error',
        { case: 'pascalCase', checkDirectories: false },
      ],
    },
  },
  {
    files: ['{frontend,backend,contracts}/src/**/*.{ts,vue}'],
    ignores: ['**/lib/{constants,test-utils}/**', '**/*.spec.ts'],
    rules: { 'standards/constants-in-lib': 'error' },
  },
  {
    files: ['{frontend,backend}/src/**/*.{ts,vue}'],
    ignores: ['**/lib/{types,test-utils}/**', 'frontend/src/api/client/routes-*.ts'],
    rules: { 'standards/types-in-lib': 'error' },
  },
  {
    files: ['backend/src/**/*.ts'],
    rules: { 'standards/separate-routes': 'error' },
  },
  {
    files: ['frontend/src/**/*.{ts,vue}'],
    ignores: ['frontend/src/lib/test-utils/**', '**/*.spec.ts'],
    rules: {
      'standards/api-client-only': 'error',
      'standards/folder-imports': 'error',
      'standards/global-components': 'error',
      'standards/library-mutations': 'error',
      'standards/tolerant-deletes': 'error',
    },
  },
  {
    files: ['frontend/src/api/client/client.ts'],
    rules: { 'standards/api-client-only': 'off' },
  },
  {
    files: ['frontend/src/api/use-library-mutation.ts'],
    rules: { 'standards/library-mutations': 'off' },
  },
  {
    files: ['frontend/src/api/client/routes-*.ts'],
    rules: { 'standards/numeric-route-ids': 'error' },
  },
  {
    files: ['frontend/src/{api,composables,lib/utils}/*/index.ts'],
    rules: { 'standards/barrel-only': 'error' },
  },
  {
    files: ['frontend/src/lib/utils/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: { 'standards/vue-free-utils': 'error' },
  },
  {
    files: ['frontend/src/**/*.ts'],
    ignores: ['frontend/src/lib/test-utils/**', '**/*.spec.ts'],
    rules: { 'standards/icons-in-vue-files': 'error' },
  },
  {
    files: ['**/*.{ts,vue}'],
    ignores: ['**/*.config.ts'],
    rules: { 'no-ternary': 'error' },
  },
  {
    files: ['{frontend/{src,e2e},eslint-rules}/**/*.spec.ts'],
    rules: { 'standards/spec-only-tests': 'error' },
  },
  {
    files: ['frontend/e2e/**/*.ts'],
    rules: { 'standards/select-text': 'error' },
  },
  {
    files: ['frontend/src/components/**/*.vue'],
    rules: { 'standards/component-folder': 'error' },
  },
  {
    files: ['frontend/src/components/base-*/**/*.{ts,vue}'],
    ignores: ['**/*.spec.ts'],
    rules: { 'standards/app-free-bases': 'error' },
  },
  {
    files: ['frontend/src/**/*.vue'],
    rules: {
      'standards/class-object-syntax': 'error',
      'standards/lucide-icons': 'error',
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
          message: 'Declare the props as an interface named Props, even for a single prop: defineProps<Props>().',
        },
      ],
    },
  },
  {
    ...pluginPlaywright.configs['flat/recommended'],
    files: ['frontend/e2e/**/*.{test,spec}.{js,ts,jsx,tsx}'],
  },
)

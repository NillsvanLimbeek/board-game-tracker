import { restrictSyntax } from './restrict-syntax'

export const vueFreeUtils = restrictSyntax(
  'Keep utils free of Vue state: move this to a composable (CODING_STANDARDS.md, "Constants, types, schemas and utils").',
  [
    'ImportDeclaration[importKind!="type"][source.value=/^(vue|vue-router|pinia|@tanstack.+|@vueuse.+)$/]',
    'CallExpression[callee.name=/^use[A-Z]/]',
  ],
)

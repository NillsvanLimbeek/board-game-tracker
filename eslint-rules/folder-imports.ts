import { restrictSyntax } from './restrict-syntax'

export const folderImports = restrictSyntax(
  'Import the module\'s folder, not a file in it (CODING_STANDARDS.md, "Specs sit beside their unit").',
  [
    'ImportDeclaration[source.value=/^@\\u002F(api|composables|lib\\u002Futils)\\u002F[^\\u002F]+\\u002F[^\\u002F]+$/]',
    'ImportDeclaration[source.value=/^\\.{1,2}\\u002F(.+\\u002F)?([^\\u002F]+)\\u002F\\2$/]',
  ],
)

import { restrictSyntax } from './restrict-syntax'

export const globalComponents = restrictSyntax(
  'Use the component by name in the template: it is registered globally (CODING_STANDARDS.md, "Components").',
  [
    'ImportDeclaration[source.value=/components.+\\.vue$/]',
  ],
)

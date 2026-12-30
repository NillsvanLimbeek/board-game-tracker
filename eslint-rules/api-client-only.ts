import { restrictSyntax } from './restrict-syntax'

export const apiClientOnly = restrictSyntax(
  'Call the API with the functions from @/api/client (CODING_STANDARDS.md, "API calls").',
  [
    'ImportDeclaration[source.value="ofetch"]',
    'CallExpression[callee.name=/^\\$?fetch$/]',
    'CallExpression[callee.object.name=/^(globalThis|window)$/][callee.property.name="fetch"]',
  ],
)

import { restrictSyntax } from './restrict-syntax'

export const separateRoutes = restrictSyntax(
  'Register each route as its own statement on a named app (CODING_STANDARDS.md, "Backend routes").',
  [
    'CallExpression[callee.property.name=/^(get|post|put|patch|delete|route)$/][callee.object.type=/^(Call|New)Expression$/][arguments.length>1][arguments.0.value=/^\\u002F/]',
  ],
)

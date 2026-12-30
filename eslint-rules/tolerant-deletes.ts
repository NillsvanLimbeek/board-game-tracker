import { restrictSyntax } from './restrict-syntax'

export const tolerantDeletes = restrictSyntax(
  'Wrap this delete in ignoreNotFound (CODING_STANDARDS.md, "API calls").',
  [
    'CallExpression[callee.name="del"]:not(CallExpression[callee.name="ignoreNotFound"] CallExpression)',
  ],
)

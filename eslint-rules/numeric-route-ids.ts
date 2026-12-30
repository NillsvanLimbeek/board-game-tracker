import { restrictSyntax } from './restrict-syntax'

export const numericRouteIds = restrictSyntax(
  'Type a route id as a number: a string also matches the routes nested below it (CODING_STANDARDS.md, "API calls").',
  [
    'TSTemplateLiteralType > TSStringKeyword',
  ],
)

import { restrictSyntax } from './restrict-syntax'

export const selectText = restrictSyntax(
  'Select all text with the locator\'s selectText(): in WebKit on Linux this shortcut moves to the start of the line, so the test only fails in CI.',
  [
    'CallExpression[callee.property.name="press"] > Literal[value=/^(ControlOrMeta|Control|Meta)[+]a$/i]',
  ],
)

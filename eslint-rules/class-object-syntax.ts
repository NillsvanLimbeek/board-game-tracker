import { restrictSyntax } from './restrict-syntax'

export const classObjectSyntax = restrictSyntax(
  'Bind conditional classes with object syntax (CODING_STANDARDS.md, "Dynamic classes use object syntax").',
  [
    'VAttribute[directive=true][key.argument.name="class"] ConditionalExpression',
    'VAttribute[directive=true][key.argument.name="class"] LogicalExpression[operator="&&"]:not(Property LogicalExpression)',
    'VAttribute[directive=true][key.argument.name="class"] TemplateLiteral[expressions.length>0]:not(Property > TemplateLiteral.key)',
  ],
)

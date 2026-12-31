import { restrictSyntax } from './restrict-syntax'

// `tileClass(isOpen && hasError)` takes values, while `names.concat(isOpen && 'ring-2')` takes classes.
const OUTSIDE_ARGUMENTS = ':not(CallExpression[callee.type="Identifier"] > .arguments, CallExpression[callee.type="Identifier"] > .arguments *)'

export const classObjectSyntax = restrictSyntax(
  'Bind conditional classes with object syntax (CODING_STANDARDS.md, "Dynamic classes use object syntax").',
  [
    `VAttribute[directive=true][key.argument.name="class"] ConditionalExpression:not(Property > .value, Property > .value *)${OUTSIDE_ARGUMENTS}`,
    `VAttribute[directive=true][key.argument.name="class"] LogicalExpression[operator="&&"]:not(Property LogicalExpression)${OUTSIDE_ARGUMENTS}`,
    `VAttribute[directive=true][key.argument.name="class"] TemplateLiteral[expressions.length>0]:not(Property TemplateLiteral)${OUTSIDE_ARGUMENTS}`,
  ],
)

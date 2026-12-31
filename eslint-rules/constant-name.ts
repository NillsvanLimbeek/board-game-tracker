import type { Rule } from 'eslint'

type VariableDeclarator = Extract<Rule.Node, { type: 'VariableDeclarator' }>
type Property = Extract<Rule.Node, { type: 'Property' }>
type ArrayExpression = Extract<Rule.Node, { type: 'ArrayExpression' }>

type Value
  = | VariableDeclarator['init']
    | Property['key' | 'value']
    | ArrayExpression['elements'][number]
    | { type: 'TSAsExpression' | 'TSSatisfiesExpression', expression: Value }

// An empty object or array is usually filled in later, so it doesn't count as fixed.
function isFixed(value: Value): boolean {
  switch (value?.type) {
    case 'Literal':
      return true
    case 'UnaryExpression':
      return value.operator === '-' && value.argument.type === 'Literal'
    case 'TemplateLiteral':
      return value.expressions.length === 0
    case 'ArrayExpression':
      return value.elements.length > 0 && value.elements.every(isFixed)
    case 'ObjectExpression':
      return value.properties.length > 0 && value.properties.every(property =>
        property.type === 'Property'
        && (!property.computed || isFixed(property.key))
        && isFixed(property.value),
      )
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
      return isFixed(value.expression)
    default:
      return false
  }
}

export const constantName: Rule.RuleModule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      name: 'Name a constant in SCREAMING_SNAKE_CASE (CODING_STANDARDS.md, "Naming").',
    },
  },
  create(context) {
    // `<script setup>` runs for every component instance, so an object there is often a variable.
    const literalsOnly = context.filename.endsWith('.vue')

    return {
      ':matches(Program, Program > ExportNamedDeclaration) > VariableDeclaration[kind="const"] > VariableDeclarator[id.name=/[a-z]/]': function (node: VariableDeclarator) {
        if (node.init?.type === 'Literal' || (!literalsOnly && isFixed(node.init)))
          context.report({ node, messageId: 'name' })
      },
    }
  },
}

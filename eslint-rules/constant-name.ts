import type { Rule } from 'eslint'

type VariableDeclarator = Extract<Rule.Node, { type: 'VariableDeclarator' }>
type Property = Extract<Rule.Node, { type: 'Property' }>
type ArrayExpression = Extract<Rule.Node, { type: 'ArrayExpression' }>

type Value
  = | VariableDeclarator['init']
    | Property['key' | 'value']
    | ArrayExpression['elements'][number]
    | { type: 'TSAsExpression' | 'TSSatisfiesExpression', expression: Value }

function isEmpty(value: Value): boolean {
  switch (value?.type) {
    case 'ArrayExpression':
      return value.elements.length === 0
    case 'ObjectExpression':
      return value.properties.length === 0
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
      return isEmpty(value.expression)
    default:
      return false
  }
}

function isFixed(value: Value): boolean {
  switch (value?.type) {
    case 'Literal':
      return true
    case 'UnaryExpression':
      return value.operator === '-' && value.argument.type === 'Literal'
    case 'TemplateLiteral':
      return value.expressions.length === 0
    case 'ArrayExpression':
      return value.elements.every(isFixed)
    case 'ObjectExpression':
      return value.properties.every(property =>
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

    function isConstant(value: Value): boolean {
      if (literalsOnly)
        return value?.type === 'Literal'

      // An empty object or array is usually filled in later.
      return isFixed(value) && !isEmpty(value)
    }

    return {
      ':matches(Program, Program > ExportNamedDeclaration) > VariableDeclaration[kind="const"] > VariableDeclarator[id.name=/[a-z]/]': function (node: VariableDeclarator) {
        if (isConstant(node.init))
          context.report({ node, messageId: 'name' })
      },
    }
  },
}

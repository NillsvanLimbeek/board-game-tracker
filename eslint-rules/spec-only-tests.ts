import type { Rule } from 'eslint'

type CallExpression = Extract<Rule.Node, { type: 'CallExpression' }>
type MemberExpression = Extract<Rule.Node, { type: 'MemberExpression' }>

/** `test`, `describe` and `serial` for `test.describe.serial`; `it` and `each` for `it.each([])`. */
function calleeNames(callee: CallExpression['callee'] | MemberExpression['property']): string[] {
  if (callee.type === 'Identifier')
    return [callee.name]
  if (callee.type === 'MemberExpression') {
    return [
      ...calleeNames(callee.object),
      ...calleeNames(callee.property),
    ]
  }
  if (callee.type === 'CallExpression')
    return calleeNames(callee.callee)
  return []
}

/** Whether a node runs inside a test or hook, instead of directly in the file or a `describe`. */
function isInsideTest(node: Rule.Node): boolean {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.type === 'CallExpression' && !calleeNames(parent.callee).includes('describe'))
      return true
  }
  return false
}

export const specOnlyTests: Rule.RuleModule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      helper: 'Move this to src/lib/test-utils/, e2e/utils/ for Playwright, or eslint-rules/test-utils/ for the spec of a rule (CODING_STANDARDS.md, "Spec files hold only tests").',
    },
  },
  create(context) {
    return {
      'FunctionDeclaration, ClassDeclaration': function (node: Rule.Node) {
        context.report({ node, messageId: 'helper' })
      },
      VariableDeclarator(node) {
        const isMock = node.init?.type === 'CallExpression' && calleeNames(node.init.callee)[0] === 'vi'
        if (node.init && !isMock && !isInsideTest(node))
          context.report({ node, messageId: 'helper' })
      },
    }
  },
}

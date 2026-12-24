import type { Rule } from 'eslint'

type CallExpression = Extract<Rule.Node, { type: 'CallExpression' }>

/** The first name in a callee: `test` for `test.describe`, `it` for `it.each([])`. */
function rootName(callee: CallExpression['callee']): string | undefined {
  if (callee.type === 'Identifier')
    return callee.name
  if (callee.type === 'MemberExpression')
    return rootName(callee.object)
  if (callee.type === 'CallExpression')
    return rootName(callee.callee)
}

function isDescribe({ callee }: Pick<CallExpression, 'callee'>): boolean {
  return rootName(callee) === 'describe'
    || (callee.type === 'MemberExpression' && callee.property.type === 'Identifier' && callee.property.name === 'describe')
}

/** Whether a node runs inside a test or hook, instead of directly in the file or a `describe`. */
function isInsideTest(node: Rule.Node): boolean {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.type === 'CallExpression' && !isDescribe(parent))
      return true
  }
  return false
}

export const specOnlyTests: Rule.RuleModule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      helper: 'Move this to src/lib/test-utils/, or e2e/utils/ for Playwright (CODING_STANDARDS.md, "Spec files hold only tests").',
    },
  },
  create(context) {
    return {
      FunctionDeclaration(node) {
        context.report({ node, messageId: 'helper' })
      },
      VariableDeclarator(node) {
        const isMock = node.init?.type === 'CallExpression' && rootName(node.init.callee) === 'vi'
        if (node.init && !isMock && !isInsideTest(node))
          context.report({ node, messageId: 'helper' })
      },
    }
  },
}

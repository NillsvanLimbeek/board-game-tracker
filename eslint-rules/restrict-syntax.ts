import type { Rule } from 'eslint'

/** Unlike `no-restricted-syntax`, whose list each config block replaces, every rule made here is set on its own. */
export function restrictSyntax(message: string, selectors: string[]): Rule.RuleModule {
  return {
    meta: {
      type: 'problem',
      schema: [],
      messages: { restricted: message },
    },
    create(context) {
      const visitor: Rule.RuleListener = Object.fromEntries(selectors.map(selector => [
        selector,
        (node: Rule.Node) => {
          if (node.loc)
            context.report({ loc: node.loc, messageId: 'restricted' })
        },
      ]))

      const { defineTemplateBodyVisitor } = context.sourceCode.parserServices
      if (defineTemplateBodyVisitor)
        return defineTemplateBodyVisitor(visitor, visitor)

      return visitor
    },
  }
}

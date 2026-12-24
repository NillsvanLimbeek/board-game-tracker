import type { Rule } from 'eslint'

export const noInterfaceComments: Rule.RuleModule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      comment: 'Rename the member until it reads without a comment (CODING_STANDARDS.md, "Comments").',
    },
  },
  create(context) {
    return {
      TSInterfaceBody(node: Rule.Node) {
        for (const comment of context.sourceCode.getCommentsInside(node)) {
          if (comment.loc)
            context.report({ loc: comment.loc, messageId: 'comment' })
        }
      },
    }
  },
}

import type { Rule } from 'eslint'

function kebabCase(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

export const componentFolder: Rule.RuleModule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      folder: 'Move {{file}} to components/{{folder}}/ (CODING_STANDARDS.md, "Specs sit beside their unit").',
    },
  },
  create(context) {
    const [file = '', parent] = context.filename.split(/[\\/]/).reverse()
    const folder = kebabCase(file.replace(/\.vue$/, ''))
    return {
      Program(node) {
        if (parent !== folder) {
          context.report({
            node,
            messageId: 'folder',
            data: { file, folder },
          })
        }
      },
    }
  },
}

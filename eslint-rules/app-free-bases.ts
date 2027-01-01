import type { Rule } from 'eslint'
import { readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import ts from 'typescript'

// `contracts` stands for Games: only their types and schemas come from there.
const APP_MODULES = /^(?:contracts|@\/api|@tanstack\/vue-query|vue-router)(?:\/|$)/

const SHAREABLE_COMPONENTS = /^(?:Base|U)[A-Z]|^(?:Component|KeepAlive|Suspense|Teleport|Transition|TransitionGroup)$/

const LINK_ATTRIBUTES = '/^(to|href)$/'

function pascalCase(tag: string): string {
  return tag.replace(/(?:^|-)([a-z])/g, (_, letter: string) => letter.toUpperCase())
}

/** An import of our own as the app writes it from elsewhere: `@/composables/use-back`. */
function aliasedName(source: string, folder: string, srcFolder: string): string {
  if (!source.startsWith('.'))
    return source

  return `@/${relative(srcFolder, resolve(folder, source)).split(sep).join('/')}`
}

function findFile(name: string, srcFolder: string): string | undefined {
  if (!name.startsWith('@/'))
    return undefined

  const path = join(srcFolder, name.slice(2))
  return [
    path,
    `${path}.ts`,
    join(path, 'index.ts'),
  ]
    .find(file => statSync(file, { throwIfNoEntry: false })?.isFile())
}

function findAppModule(source: string, folder: string, srcFolder: string, visited = new Set<string>()): string | undefined {
  const name = aliasedName(source, folder, srcFolder)
  if (APP_MODULES.test(name))
    return name

  const file = findFile(name, srcFolder)
  if (!file || visited.has(file))
    return undefined
  visited.add(file)

  for (const { fileName } of ts.preProcessFile(readFileSync(file, 'utf8')).importedFiles) {
    const appModule = findAppModule(fileName, resolve(file, '..'), srcFolder, visited)
    if (appModule)
      return appModule
  }
  return undefined
}

export const appFreeBases: Rule.RuleModule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      appModule: 'A Base component is free of Games, the API and routing, and this leads to {{name}}. Take what it shows through props and slots, or drop Base from its name (CODING_STANDARDS.md, "Repeated looks become base components").',
      appComponent: 'A Base component only renders Base components and those of Nuxt UI and Vue. Take {{name}} through a slot, or drop Base from the name of this component (CODING_STANDARDS.md, "Repeated looks become base components").',
      route: 'A Base component knows no routes. Take the link through a prop, or drop Base from its name (CODING_STANDARDS.md, "Repeated looks become base components").',
    },
  },
  create(context) {
    const file = resolve(context.cwd, context.filename)
    const srcFolder = file.slice(0, file.lastIndexOf(`${sep}components${sep}`))

    function reportImport(node: Rule.Node): void {
      if (!('source' in node) || node.source?.type !== 'Literal')
        return
      const name = findAppModule(String(node.source.value), resolve(file, '..'), srcFolder)
      if (name) {
        context.report({
          node,
          messageId: 'appModule',
          data: { name },
        })
      }
    }

    function reportRoute({ loc }: Rule.Node): void {
      context.report({ loc: loc!, messageId: 'route' })
    }

    const script: Rule.RuleListener = {
      ImportDeclaration: reportImport,
      ImportExpression: reportImport,
      ExportAllDeclaration: reportImport,
      ExportNamedDeclaration: reportImport,
      TSImportType: reportImport,
    }

    const { defineTemplateBodyVisitor } = context.sourceCode.parserServices
    if (!defineTemplateBodyVisitor)
      return script

    return defineTemplateBodyVisitor({
      'VElement[rawName=/^[A-Z]|-/]': ({ rawName, loc }: Rule.Node & { rawName: string }) => {
        if (!SHAREABLE_COMPONENTS.test(pascalCase(rawName))) {
          context.report({
            loc: loc!,
            messageId: 'appComponent',
            data: { name: rawName },
          })
        }
      },
      'Identifier[name=/^\\$(route|router)$/]': reportRoute,
      [`VAttribute[directive=false][key.name=${LINK_ATTRIBUTES}][value.value=/^\\u002F/]`]: reportRoute,
      [`VAttribute[directive=true][key.argument.name=${LINK_ATTRIBUTES}] Literal[value=/^\\u002F/]`]: reportRoute,
      [`VAttribute[directive=true][key.argument.name=${LINK_ATTRIBUTES}] TemplateElement:first-child[value.raw=/^\\u002F/]`]: reportRoute,
    }, script)
  },
}

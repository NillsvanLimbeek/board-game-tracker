import { restrictSyntax } from './restrict-syntax'

export const constantName = restrictSyntax(
  'Name a constant in SCREAMING_SNAKE_CASE (CODING_STANDARDS.md, "Naming").',
  [
    'Program > VariableDeclaration[kind="const"] > VariableDeclarator[id.name=/[a-z]/][init.type="Literal"]',
    'Program > ExportNamedDeclaration > VariableDeclaration[kind="const"] > VariableDeclarator[id.name=/[a-z]/][init.type="Literal"]',
  ],
)

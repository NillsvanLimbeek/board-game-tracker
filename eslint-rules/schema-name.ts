import { restrictSyntax } from './restrict-syntax'

export const schemaName = restrictSyntax(
  'Name a Valibot schema in PascalCase with a Schema suffix (CODING_STANDARDS.md, "Naming").',
  [
    'Program > VariableDeclaration > VariableDeclarator[init.callee.object.name="v"][init.callee.property.name!=/parse|^get|^is$|^flatten$/i][id.name!=/^[A-Z][A-Za-z0-9]*Schema$/]',
    'Program > ExportNamedDeclaration > VariableDeclaration > VariableDeclarator[init.callee.object.name="v"][init.callee.property.name!=/parse|^get|^is$|^flatten$/i][id.name!=/^[A-Z][A-Za-z0-9]*Schema$/]',
  ],
)

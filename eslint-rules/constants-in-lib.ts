import { restrictSyntax } from './restrict-syntax'

export const constantsInLib = restrictSyntax(
  'Move this constant to src/lib/constants/ (CODING_STANDARDS.md, "Constants, types, schemas and utils").',
  [
    'Program > VariableDeclaration > VariableDeclarator[id.name=/^[A-Z][A-Z0-9_]*$/][id.name!=/_(COLUMNS|ORDER)$/]',
    'Program > ExportNamedDeclaration > VariableDeclaration > VariableDeclarator[id.name=/^[A-Z][A-Z0-9_]*$/][id.name!=/_(COLUMNS|ORDER)$/]',
  ],
)

import { restrictSyntax } from './restrict-syntax'

export const typesInLib = restrictSyntax(
  'Move this type to src/lib/types/ (CODING_STANDARDS.md, "Constants, types, schemas and utils").',
  [
    'Program > TSInterfaceDeclaration[id.name!=/^(Props|Emits)$/]',
    'Program > ExportNamedDeclaration > TSInterfaceDeclaration[id.name!=/^(Props|Emits)$/]',
    'Program > TSTypeAliasDeclaration[id.name!=/^(Props|Emits)$/][typeAnnotation.typeName.left.name!="v"][typeAnnotation.elementType.typeName.left.name!="v"]',
    'Program > ExportNamedDeclaration > TSTypeAliasDeclaration[id.name!=/^(Props|Emits)$/][typeAnnotation.typeName.left.name!="v"][typeAnnotation.elementType.typeName.left.name!="v"]',
  ],
)

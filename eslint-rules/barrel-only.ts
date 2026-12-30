import { restrictSyntax } from './restrict-syntax'

export const barrelOnly = restrictSyntax(
  'Keep a barrel to `export * from` lines (CODING_STANDARDS.md, "Specs sit beside their unit").',
  [
    'Program > :not(ExportAllDeclaration)',
  ],
)

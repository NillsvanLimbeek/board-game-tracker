import { restrictSyntax } from './restrict-syntax'

export const libraryMutations = restrictSyntax(
  'Use useLibraryMutation. For a mutation that leaves the Library alone, disable this rule on the line (CODING_STANDARDS.md, "API calls").',
  [
    'ImportSpecifier[imported.name="useMutation"]',
  ],
)

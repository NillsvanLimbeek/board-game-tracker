import { restrictSyntax } from './restrict-syntax'

export const iconsInVueFiles = restrictSyntax(
  'Write icon names in a .vue file, where the build finds them (CODING_STANDARDS.md, "Icons come from Lucide").',
  [
    'Literal[value=/^i-/]',
    'TemplateElement[value.raw=/^i-/]',
  ],
)

import { restrictSyntax } from './restrict-syntax'

export const lucideIcons = restrictSyntax(
  'Write the name of a Lucide icon out in full, such as i-lucide-plus (CODING_STANDARDS.md, "Icons come from Lucide").',
  [
    'Literal[value=/^i-(?!lucide-)/]',
    'VLiteral[value=/^i-(?!lucide-)/]',
    'TemplateLiteral[expressions.length>0] > TemplateElement[value.raw=/i-lucide-/]',
    'BinaryExpression[operator="+"] > Literal[value=/i-lucide-/]',
  ],
)

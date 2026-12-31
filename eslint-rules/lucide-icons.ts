import { restrictSyntax } from './restrict-syntax'

export const lucideIcons = restrictSyntax(
  'Write the name of a Lucide icon out in full, such as i-lucide-plus (CODING_STANDARDS.md, "Icons come from Lucide").',
  [
    'Literal[value=/^i-(?!lucide-)/]',
    'VLiteral[value=/^i-(?!lucide-)/]',
    'VElement[rawName="UIcon"] > VStartTag > VAttribute[key.name="name"] > VLiteral[value=/^[a-z0-9-]+:/]',
    'VElement[rawName="UIcon"] > VStartTag > VAttribute[directive=true][key.argument.name="name"] Literal[value=/^[a-z0-9-]+:/]',
    'VAttribute[key.name=/icon$/] > VLiteral[value=/^[a-z0-9-]+:/]',
    'VAttribute[directive=true][key.argument.name=/icon$/] Literal[value=/^[a-z0-9-]+:/]',
    'TemplateLiteral[expressions.length>0] > TemplateElement[tail=false][value.raw=/i-lucide-[a-z0-9-]*$/]',
    'BinaryExpression[operator="+"] > Literal[value=/i-lucide-/]',
  ],
)

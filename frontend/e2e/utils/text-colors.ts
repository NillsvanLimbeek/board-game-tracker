import type { Locator } from '@playwright/test'

// Nuxt UI's own error colour, Tailwind's red-500. WebKit rounds its last number differently.
export const ERROR_RING = /oklch\(0\.637 0\.237 25\.33\d*\) 0px 0px 0px 2px/

export function textColors(field: Locator): Promise<{ background: string, text: string, italics: string }> {
  return field.evaluate(el => ({
    background: getComputedStyle(el).backgroundColor,
    text: getComputedStyle(el).color,
    italics: getComputedStyle(el.querySelector('em')!).color,
  }))
}

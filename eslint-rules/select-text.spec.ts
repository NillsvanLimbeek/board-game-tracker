import { selectText } from './select-text'
import { testRule } from './test-utils/test-rule'

testRule('select-text', selectText, {
  ts: {
    allowed: [
      `await page.getByLabel('Name').selectText()`,
      `await editor.press('Enter')`,
      `await editor.press('ControlOrMeta+b')`,
      `await editor.press('a')`,
      `await expect(shortcut).toHaveText('Control+A')`,
    ],
    reported: [
      `await editor.press('ControlOrMeta+a')`,
      `await editor.press('Control+A')`,
      `await page.keyboard.press('Meta+a')`,
    ],
  },
})

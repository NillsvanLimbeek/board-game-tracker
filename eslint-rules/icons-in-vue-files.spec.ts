import { iconsInVueFiles } from './icons-in-vue-files'
import { testRule } from './test-utils/test-rule'

testRule('icons-in-vue-files', iconsInVueFiles, {
  ts: {
    allowed: [
      `const DIFFICULTY = { label: 'Light', value: 'light' }`,
      `const id = 'wi-fi'`,
      `const label = \`Wi-fi for \${name}\``,
    ],
    reported: [
      `const ACTION = { label: 'Add a game', icon: 'i-lucide-plus' }`,
      `const icon = \`i-lucide-\${name}\``,
      `const icon = \`i-lucide-plus\``,
    ],
  },
})

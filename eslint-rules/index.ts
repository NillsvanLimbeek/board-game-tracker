import type { ESLint } from 'eslint'
import { componentFolder } from './component-folder'
import { noInterfaceComments } from './no-interface-comments'
import { specOnlyTests } from './spec-only-tests'

/** Rules that check `CODING_STANDARDS.md` where no existing ESLint rule does. */
export const standards: ESLint.Plugin = {
  rules: {
    'component-folder': componentFolder,
    'no-interface-comments': noInterfaceComments,
    'spec-only-tests': specOnlyTests,
  },
}

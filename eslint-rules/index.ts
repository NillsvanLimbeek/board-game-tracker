import type { ESLint } from 'eslint'
import { apiClientOnly } from './api-client-only'
import { appFreeBases } from './app-free-bases'
import { barrelOnly } from './barrel-only'
import { classObjectSyntax } from './class-object-syntax'
import { componentFolder } from './component-folder'
import { constantName } from './constant-name'
import { constantsInLib } from './constants-in-lib'
import { folderImports } from './folder-imports'
import { globalComponents } from './global-components'
import { iconsInVueFiles } from './icons-in-vue-files'
import { libraryMutations } from './library-mutations'
import { lucideIcons } from './lucide-icons'
import { noInterfaceComments } from './no-interface-comments'
import { numericRouteIds } from './numeric-route-ids'
import { schemaName } from './schema-name'
import { selectText } from './select-text'
import { separateRoutes } from './separate-routes'
import { specOnlyTests } from './spec-only-tests'
import { tolerantDeletes } from './tolerant-deletes'
import { typesInLib } from './types-in-lib'
import { vueFreeUtils } from './vue-free-utils'

/** Rules that check `CODING_STANDARDS.md` where no existing ESLint rule does. */
export const standards: ESLint.Plugin = {
  rules: {
    'api-client-only': apiClientOnly,
    'app-free-bases': appFreeBases,
    'barrel-only': barrelOnly,
    'class-object-syntax': classObjectSyntax,
    'component-folder': componentFolder,
    'constant-name': constantName,
    'constants-in-lib': constantsInLib,
    'folder-imports': folderImports,
    'global-components': globalComponents,
    'icons-in-vue-files': iconsInVueFiles,
    'library-mutations': libraryMutations,
    'lucide-icons': lucideIcons,
    'no-interface-comments': noInterfaceComments,
    'numeric-route-ids': numericRouteIds,
    'schema-name': schemaName,
    'select-text': selectText,
    'separate-routes': separateRoutes,
    'spec-only-tests': specOnlyTests,
    'tolerant-deletes': tolerantDeletes,
    'types-in-lib': typesInLib,
    'vue-free-utils': vueFreeUtils,
  },
}

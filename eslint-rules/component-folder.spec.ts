import { componentFolder } from './component-folder'
import { testRule } from './test-utils/test-rule'

testRule('component-folder', componentFolder, {
  vue: {
    allowed: [
      { code: '<template><li /></template>', filename: 'frontend/src/components/game-row/GameRow.vue' },
      { code: '<template><button /></template>', filename: 'frontend/src/components/base-action-button/BaseActionButton.vue' },
    ],
    reported: [
      { code: '<template><li /></template>', filename: 'frontend/src/components/GameRow.vue' },
      { code: '<template><li /></template>', filename: 'frontend/src/components/GameRow/GameRow.vue' },
      { code: '<template><li /></template>', filename: 'frontend/src/components/game-list/GameRow.vue' },
      { code: '<template><li /></template>', filename: 'frontend/src/components/game-row/parts/GameRow.vue' },
    ],
  },
})

import { initBackground } from './shared/background.js'

import { SETTINGS_MIGRATIONS } from './migrations.js'

initBackground({
  productPath: 'control-panel-for-youtube',
  significantVersions: ['1.31'],
  migrations: SETTINGS_MIGRATIONS,
})

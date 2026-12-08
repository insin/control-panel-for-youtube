import { get, remove, set } from './shared/settings.js'
import { isObject } from './shared/settings-schema.js'

import { DEFAULT_SETTINGS } from './default-settings.js'

export async function migrateUserSettings() {
  const stored = await get()
  const settings = isObject(stored.settings) ? { ...stored.settings } : {}
  const legacyKeys = Object.keys(DEFAULT_SETTINGS).filter((key) => Object.hasOwn(stored, key))
  for (const key of legacyKeys) {
    if (!Object.hasOwn(settings, key)) settings[key] = stored[key]
  }
  await set({
    settings,
    ...(!Object.hasOwn(stored, 'lastLayout') && ['desktop', 'mobile'].includes(stored.version)
      ? { lastLayout: stored.version }
      : {}),
    ...(!Object.hasOwn(stored, 'collapsedGroups') && Array.isArray(stored.collapsedOptions)
      ? { collapsedGroups: stored.collapsedOptions }
      : {}),
  })
  await remove([...legacyKeys, 'version', 'collapsedOptions'])
}

/** @type {import('./shared/types').SettingsMigrations} */
export const SETTINGS_MIGRATIONS = [['1.39.0', migrateUserSettings]]

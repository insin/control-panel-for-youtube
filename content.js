/** @type {BroadcastChannel} */
let channel
let initialConfigSent = false
/** @type {Set<string>} */
let configKeys
let pendingConfig = {}

window.addEventListener('message', (event) => {
  if (event.source !== window || !event.data || channel) return
  if (event.data.type != 'init' || !event.data.channelName || !Array.isArray(event.data.configKeys))
    return
  channel = new BroadcastChannel(event.data.channelName)
  configKeys = new Set(event.data.configKeys)
  channel.addEventListener('message', storeConfigChangesFromPageScript)
  chrome.storage.local.onChanged.addListener(onStorageChanged)
  chrome.storage.local.get((storedConfig) => {
    if (chrome.runtime.lastError) {
      console.error('[content] could not read settings', chrome.runtime.lastError)
      return
    }
    const config = {
      ...Object.fromEntries(Object.entries(storedConfig).filter(([key]) => configKeys.has(key))),
      ...pendingConfig,
    }
    pendingConfig = {}
    initialConfigSent = true
    channel.postMessage({ type: 'initial', config })
  })
})

/** @param {{[key: string]: chrome.storage.StorageChange}} storageChanges */
function onStorageChanged(storageChanges) {
  const config = Object.fromEntries(
    Object.entries(storageChanges)
      .filter(([key]) => configKeys.has(key))
      .map(([key, { newValue }]) => [key, newValue]),
  )
  if (!Object.keys(config).length) return
  if (!initialConfigSent) Object.assign(pendingConfig, config)
  else channel.postMessage({ type: 'change', config })
}

/** @param {MessageEvent<Partial<import('./types').StoredConfig>>} message */
async function storeConfigChangesFromPageScript({ data: changes }) {
  const { settings, lastLayout } = changes
  try {
    const { set, setSettings } = await import(chrome.runtime.getURL('shared/settings.js'))
    if (settings && Object.keys(settings).length) await setSettings(settings)
    if (lastLayout == 'desktop' || lastLayout == 'mobile') await set({ lastLayout })
  } catch (error) {
    console.error('[content] could not save settings', error)
  }
}

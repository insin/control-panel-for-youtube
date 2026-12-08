//#region Default settings
/** @type {import("./types").EmbedSettings} */
const DEFAULT_SETTINGS = {
  hideEmbedPauseOverlay: true,
  hideEmbedShareButton: true,
  hideEndCards: true,
  hideEndVideos: true,
  hideInfoPanels: true,
  removePink: false,
}
//#endregion

//#region State
let enabled = true
let debug = false

/** @type {import('./types').EmbedSettings} */
let settings

let initialConfigRead = false
/** @type {Partial<import('./types').StoredConfig>} */
let pendingEmbedConfig = {}
//#endregion

//#region Logging
function log(...args) {
  if (debug) {
    console.log('🛏️', ...args)
  }
}
//#endregion

//#region Utility functions
function addStyle(css = '') {
  let $style = document.createElement('style')
  if (css) {
    $style.textContent = css
  }
  document.head.appendChild($style)
  return $style
}

/**
 * @param {string} str
 * @return {string}
 */
function dedent(str) {
  str = str.replace(/^[ \t]*\r?\n/, '')
  let indent = /^[ \t]+/m.exec(str)
  if (indent) str = str.replace(new RegExp('^' + indent[0], 'gm'), '')
  return str.replace(/(\r?\n)[ \t]+$/, '$1')
}
//#endregion

//#region CSS
const configureCss = (() => {
  /** @type {HTMLStyleElement} */
  let $style

  return function configureCss() {
    if (!enabled) {
      log('removing stylesheet')
      $style?.remove()
      $style = null
      return
    }

    let cssRules = []
    let hideCssSelectors = []

    if (settings.hideEmbedPauseOverlay) {
      hideCssSelectors.push('.ytp-pause-overlay-container')
    }

    if (settings.hideEmbedShareButton) {
      hideCssSelectors.push('.ytp-share-button')
    }

    if (settings.hideEndCards) {
      hideCssSelectors.push('.ytp-ce-element')
    }

    if (settings.hideEndVideos) {
      hideCssSelectors.push('.videowall-endscreen')
    }

    if (settings.hideInfoPanels) {
      hideCssSelectors.push('.ytp-info-panel-preview')
    }

    if (settings.removePink) {
      cssRules.push(`
        .ytp-play-progress {
          background: #f03 !important;
        }
      `)
    }

    if (hideCssSelectors.length > 0) {
      cssRules.push(`
        ${hideCssSelectors.join(',\n')} {
          display: none !important;
        }
      `)
    }

    let css = cssRules.map(dedent).join('\n')
    if ($style == null) {
      $style = addStyle(css)
    } else {
      $style.textContent = css
    }
  }
})()
//#endregion

//#region Main
function main() {
  if (enabled) {
    configureCss()
  }
}

/** @param {{[key: string]: chrome.storage.StorageChange}} changes */
function onConfigChanged(changes) {
  if (!['settings', 'enabled', 'debug'].some((key) => Object.hasOwn(changes, key))) return
  if (changes.settings)
    settings = {
      ...DEFAULT_SETTINGS,
      .../** @type {Partial<import('./types').EmbedSettings>} */ (changes.settings.newValue),
    }
  if (changes.debug) {
    const nextDebug = /** @type {boolean} */ (changes.debug.newValue ?? false)
    const debugChanged = nextDebug != debug
    if (debugChanged) log('disabling debug mode')
    debug = nextDebug
    if (debugChanged) log('enabled debug mode')
  }
  if (changes.enabled) {
    const nextEnabled = /** @type {boolean} */ (changes.enabled.newValue ?? true)
    if (nextEnabled != enabled) log(`${nextEnabled ? 'en' : 'dis'}abling extension functionality`)
    enabled = nextEnabled
  }
  configureCss()
}

chrome.storage.local.onChanged.addListener((changes) => {
  if (initialConfigRead) onConfigChanged(changes)
  else for (const [key, { newValue }] of Object.entries(changes)) pendingEmbedConfig[key] = newValue
})
chrome.storage.local.get((stored) => {
  if (chrome.runtime.lastError) {
    console.error('[embed] could not read settings', chrome.runtime.lastError)
    return
  }
  const { settings: storedSettings = {}, ...localConfig } = { ...stored, ...pendingEmbedConfig }
  settings = { ...DEFAULT_SETTINGS, ...storedSettings }
  enabled = localConfig.enabled ?? true
  debug = localConfig.debug ?? false
  log('initial config', { enabled, debug, settings })
  pendingEmbedConfig = {}
  initialConfigRead = true
  main()
})
//#endregion

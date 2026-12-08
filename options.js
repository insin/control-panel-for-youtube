import { createFeatureSearchController } from './shared/feature-search-controller.js'
import { get, set, setSettings } from './shared/settings.js'
import { createSettingsTransferController } from './shared/settings-transfer-controller.js'

import { DEFAULT_SETTINGS } from './default-settings.js'
import { settingsTransfer } from './schemas.js'

import './shared/options-components.js'

const $body = document.body

//#region Theme hooks
/** @type {'chrome' | 'edge' | 'firefox' | 'ios' | 'mac'} */
const browser = (() => {
  const ua = navigator.userAgent.toLowerCase()
  if (ua.includes('firefox')) return 'firefox'
  else if (ua.includes('edg/')) return 'edge'
  else if (ua.includes('safari') && !ua.includes('chrome'))
    return ua.includes('iphone') || ua.includes('ipad') ? 'ios' : 'mac'
  return 'chrome'
})()
/** @type {typeof browser | 'legacy'} */
let theme = browser
document.body.classList.add(`browser-${browser}`, theme)

function updateOptionsStyle() {
  const selected = optionsConfig.optionsStyle
  const next = ['chrome', 'edge', 'firefox', 'ios', 'mac', 'legacy'].includes(selected)
    ? selected
    : browser
  if (next == theme) return
  $body.classList.remove(theme)
  theme = /** @type {typeof theme} */ (next)
  $body.classList.add(theme)
}
//#endregion

//#region Localisation
document.title = chrome.i18n.getMessage('extensionName')

for (const gridItemsRelative of ['1', '2', '3']) {
  const $option = document.querySelector(
    `select[name="minimumGridItemsPerRow"] option[value="+${gridItemsRelative}"]`,
  )
  if ($option) {
    $option.textContent = chrome.i18n.getMessage('autoPlusX', `+${gridItemsRelative}`)
  } else {
    console.warn('could not find <option> for gridItemsRelative', gridItemsRelative)
  }
}

for (const gridItemsMinimum of ['3', '4', '5', '6']) {
  const $option = document.querySelector(
    `select[name="minimumGridItemsPerRow"] option[value="${gridItemsMinimum}"]`,
  )
  if ($option) {
    $option.textContent = chrome.i18n.getMessage('atLeastX', gridItemsMinimum)
  } else {
    console.warn('could not find <option> for gridItemsMinimum', gridItemsMinimum)
  }
}

for (const translationId of [
  'features',
  'settings',
  'featuresDisabledInfo',
  'backupAndRestoreOptions',
  'ads',
  'annoyances',
  'channelPages',
  'debugOptions',
  'embeddedVideos',
  'enabled',
  'newVideoPlayerUI',
  'recentChanges',
  'shorts',
  'uiTweaks',
  'videoLists',
  'videoPages',
]) {
  const $el = document.getElementById(translationId)
  if ($el) {
    $el.textContent = chrome.i18n.getMessage(translationId)
  } else {
    console.warn('could not find element for translationId', translationId)
  }
}

//#endregion

document.getElementById('featureSearchEmpty').textContent =
  chrome.i18n.getMessage('noMatchingFeatures')

for (const [id, attribute, key] of [
  ['featureSearchInput', 'placeholder', 'searchFeatures'],
  ['featureSearchInput', 'aria-label', 'searchFeatures'],
  ['featureSearchToggle', 'aria-label', 'searchFeatures'],
  ['featureSearchClear', 'aria-label', 'clearFeatureSearch'],
])
  document.getElementById(id).setAttribute(attribute, chrome.i18n.getMessage(key))

//#region Default config
const defaults = {
  ...DEFAULT_SETTINGS,
  animateHiding: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
}
const defaultConfig = {
  enabled: true,
  debug: false,
  debugLogGetElementStats: false,
  debugLogGridObservers: false,
  debugManualHiding: false,
  collapsedGroups: [],
  lastLayout: /Android|iP(ad|hone)/.test(navigator.userAgent) ? 'mobile' : 'desktop',
  optionsStyle: 'automatic',
  tab: 'features',
}
//#endregion

//#region Config & variables
/** @type {import("./types").StoredConfig} */
let optionsConfig

const $collapsibleLabels = document.querySelectorAll(
  'section.labelled.collapsible > label[data-collapse-id]',
)
const $form = document.querySelector('form')
const $hiddenChannels = /** @type {HTMLElement} */ (document.querySelector('#hiddenChannels'))
const $hiddenChannelsDetails = /** @type {HTMLDetailsElement} */ (
  document.querySelector('#hiddenChannelsDetails')
)
const $hiddenChannelsSummary = /** @type {HTMLElement} */ (
  document.querySelector('#hiddenChannelsSummary')
)
//#endregion

//#region Features and settings
const $tablist = /** @type {HTMLElement} */ (document.querySelector('.tabs'))
const $tabs = Array.from($tablist.querySelectorAll('button'))
const $panels = /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.panel'))
const featureSearchController = createFeatureSearchController({
  panel: document.getElementById('featureSearchResults'),
  input: /** @type {HTMLInputElement} */ (document.getElementById('featureSearchInput')),
  row: document.getElementById('featureSearchRow'),
  toggle: document.getElementById('featureSearchToggle'),
  clear: document.getElementById('featureSearchClear'),
  empty: document.getElementById('featureSearchEmpty'),
  onOpen: () => selectOptionsTab('features'),
  onFilteringChange: () => updateCollapsedOptionsDisplay(),
})
const $importMessages = document.getElementById('importMessages')
const $importButton = /** @type {HTMLButtonElement} */ (document.getElementById('importSettings'))
const $exportButton = document.getElementById('exportSettings')
const settingsTransferController = createSettingsTransferController({
  transfer: settingsTransfer,
  filenamePrefix: 'control-panel-for-youtube',
  browser,
  isBrowserAction: $body.classList.contains('browserAction'),
  importButton: $importButton,
  exportButton: $exportButton,
  fileInput: /** @type {HTMLInputElement} */ (document.querySelector('input[type="file"]')),
  onImportResult(result) {
    $importMessages.textContent = !result
      ? ''
      : [
          chrome.i18n.getMessage(result.success ? 'settingsImported' : 'settingsNotImported'),
          ...result.issues.map(({ code, detail }) => chrome.i18n.getMessage(code, detail)),
        ].join('\n\n')
    $importMessages.classList.toggle('text-error', Boolean(result && !result.success))
    $importMessages.classList.toggle('text-success', Boolean(result?.success))
  },
  onExportError() {
    const message = document.getElementById('exportMessages')
    message.textContent = chrome.i18n.getMessage('settingsExportFailed')
    message.classList.add('text-error')
  },
})
if (settingsTransferController.importRequiresTab) {
  $importButton.textContent = chrome.i18n.getMessage('openOptionsPage')
  $importMessages.textContent = chrome.i18n.getMessage('optionsPageImportSettingsNote')
}
if (settingsTransferController.exportRequiresTab) {
  $exportButton.textContent = chrome.i18n.getMessage('openOptionsPage')
  document.getElementById('exportMessages').textContent = chrome.i18n.getMessage(
    'optionsPageExportSettingsNote',
  )
}
function selectOptionsTab(tab) {
  optionsConfig.tab = tab
  void storeConfigChanges({ tab })
  updateTabsDisplay()
}
function onTabClick(event) {
  $tablist.classList.add('animate')
  selectOptionsTab(event.currentTarget.dataset.tab)
}
function onTabKeyDown(event) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  const current = $tabs.indexOf(event.currentTarget)
  const direction = getComputedStyle($tablist).direction == 'rtl' ? -1 : 1
  const next =
    event.key == 'Home'
      ? 0
      : event.key == 'End'
        ? $tabs.length - 1
        : (current + (event.key == 'ArrowRight' ? direction : -direction) + $tabs.length) %
          $tabs.length
  event.preventDefault()
  $tabs[next].click()
  $tabs[next].focus()
}
function updateTabsDisplay() {
  $tablist.style.setProperty('--tab-count', String($tabs.length))
  $tablist.style.setProperty(
    '--selected-tab-index',
    String($tabs.findIndex((tab) => tab.dataset.tab == optionsConfig.tab)),
  )
  for (const tab of $tabs) {
    const selected = tab.dataset.tab == optionsConfig.tab
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1
  }
  for (const panel of $panels)
    panel.style.display = panel.dataset.tab == optionsConfig.tab ? 'block' : 'none'
  const enabled = document.getElementById('enabledToggle')
  enabled.setAttribute('aria-pressed', String(optionsConfig.enabled))
  enabled.setAttribute('aria-label', chrome.i18n.getMessage('extensionName'))
  document.getElementById('enabled').textContent = chrome.i18n.getMessage(
    optionsConfig.enabled ? 'enabled' : 'disabled',
  )
  featureSearchController.updateDisplay(optionsConfig.tab == 'features')
}
//#endregion

//#region Utility functions
/**
 * @param {keyof HTMLElementTagNameMap} tagName
 * @param {({[key: string]: any} | null)?} attributes
 * @param {...any} children
 * @returns {HTMLElement}
 */
function h(tagName, attributes, ...children) {
  const $el = document.createElement(tagName)

  if (attributes) {
    for (const [prop, value] of Object.entries(attributes)) {
      if (prop.startsWith('on') && typeof value == 'function') {
        $el.addEventListener(prop.slice(2).toLowerCase(), value)
      } else {
        $el[prop] = value
      }
    }
  }

  for (const child of children) {
    if (child == null || child === false) continue
    if (child instanceof Node) {
      $el.appendChild(child)
    } else {
      $el.insertAdjacentText('beforeend', String(child))
    }
  }

  return $el
}
//#endregion

//#region Options page functions
function onToggleCollapse(e) {
  if (theme == 'ios' || featureSearchController.isFiltering) return
  const collapsedOptions = optionsConfig.collapsedGroups.slice()
  const collapseId = e.currentTarget.getAttribute('data-collapse-id')
  const index = collapsedOptions.indexOf(collapseId)
  if (index == -1) {
    collapsedOptions.push(collapseId)
  } else {
    collapsedOptions.splice(index, 1)
  }
  optionsConfig.collapsedGroups = collapsedOptions
  storeConfigChanges({ collapsedGroups: collapsedOptions })
  updateDisplay()
}

/**
 * @param {Event} e
 */
function onFormChanged(e) {
  const $el = /** @type {HTMLInputElement} */ (e.target)
  const prop = $el.name
  if (!prop) return
  const value = $el.type == 'checkbox' ? $el.checked : $el.value
  if (Object.hasOwn(DEFAULT_SETTINGS, prop)) {
    optionsConfig.settings[prop] = value
    void storeConfigChanges({ settings: { [prop]: value } })
  } else if (Object.hasOwn(defaultConfig, prop)) {
    optionsConfig[prop] = value
    void storeConfigChanges({ [prop]: value })
  }
  updateDisplay()
}

/** @param {{[key: string]: chrome.storage.StorageChange}} changes */
function onStorageChanged(changes) {
  if (!Object.keys(changes).some((key) => key == 'settings' || Object.hasOwn(defaultConfig, key)))
    return
  for (const [key, { newValue }] of Object.entries(changes)) {
    if (key == 'settings') {
      optionsConfig.settings = {
        ...defaults,
        .../** @type {Partial<import('./types').UserSettings>} */ (newValue),
      }
      for (const [name, value] of Object.entries(optionsConfig.settings)) setFormValue(name, value)
    } else if (Object.hasOwn(defaultConfig, key)) {
      optionsConfig[key] = newValue ?? defaultConfig[key]
      setFormValue(key, optionsConfig[key])
    }
  }
  updateOptionsStyle()
  updateDisplay()
}

async function refreshConfiguration() {
  const { settings: storedSettings = {}, ...storedConfig } = await get()
  optionsConfig = {
    ...defaultConfig,
    ...storedConfig,
    settings: { ...defaults, ...storedSettings },
  }
  for (const [key, value] of Object.entries(optionsConfig))
    if (key != 'settings') setFormValue(key, value)
  for (const [key, value] of Object.entries(optionsConfig.settings)) setFormValue(key, value)
  updateOptionsStyle()
  updateDisplay()
}

function setFormValue(prop, value) {
  if (!Object.hasOwn($form.elements, prop)) return

  const $el = /** @type {HTMLInputElement} */ ($form.elements[prop])
  if ($el.type == 'checkbox') {
    $el.checked = value
  } else {
    $el.value = value
  }
}

/**
 * Route feature settings through the serialised background writer.
 * @param {Partial<import("./types").StoredConfig>} changes
 */
async function storeConfigChanges(changes) {
  const { settings: settingsChanges, ...localChanges } = changes
  const internal = Object.fromEntries(
    Object.entries(localChanges).filter(([key]) => Object.hasOwn(defaultConfig, key)),
  )
  try {
    if (settingsChanges && Object.keys(settingsChanges).length) await setSettings(settingsChanges)
    if (Object.keys(internal).length) await set(internal)
  } catch (error) {
    console.error('[options] could not save settings', error)
    await refreshConfiguration()
  }
}

function shouldDisplayHiddenChannels() {
  return optionsConfig.settings.hideChannels && optionsConfig.settings.hiddenChannels.length > 0
}

function updateDisplay() {
  $body.classList.toggle('debugging', optionsConfig.debug)
  $body.classList.toggle('desktop', optionsConfig.lastLayout == 'desktop')
  $body.classList.toggle('disabled', !optionsConfig.enabled)
  $body.classList.toggle(
    'displayingGridAsList',
    optionsConfig.settings.displayHomeGridAsList ||
      optionsConfig.settings.displaySubscriptionsGridAsList,
  )
  $body.classList.toggle('fullSizeTheaterMode', optionsConfig.settings.fullSizeTheaterMode)
  $body.classList.toggle('hiddenChannels', shouldDisplayHiddenChannels())
  $body.classList.toggle('hidingHiddenVideos', optionsConfig.settings.hideHiddenVideos)
  $body.classList.toggle('hidingWatched', optionsConfig.settings.hideWatched)
  $body.classList.toggle('jpegSnapshot', optionsConfig.settings.snapshotFormat == 'jpeg')
  $body.classList.toggle('mobile', optionsConfig.lastLayout == 'mobile')
  $body.classList.toggle('snapshot', optionsConfig.settings.addTakeSnapshot)
  $body.classList.toggle('tidyingGuideSidebar', optionsConfig.settings.tidyGuideSidebar)
  updateTabsDisplay()
  updateCollapsedOptionsDisplay()
  updateHiddenChannelsDisplay()
  featureSearchController.update()
}

function updateCollapsedOptionsDisplay() {
  for (const $label of $collapsibleLabels) {
    $label.parentElement.classList.toggle(
      'collapsed',
      !(featureSearchController.isFiltering && $label.closest('#featureSearchResults')) &&
        optionsConfig.collapsedGroups.includes($label.getAttribute('data-collapse-id')),
    )
  }
}

function updateHiddenChannelsDisplay() {
  if (!shouldDisplayHiddenChannels()) return

  $hiddenChannelsSummary.textContent = chrome.i18n.getMessage(
    'hiddenChannelsSummary',
    String(optionsConfig.settings.hiddenChannels.length),
  )

  if (!$hiddenChannelsDetails.open) return

  while ($hiddenChannels.hasChildNodes()) $hiddenChannels.firstChild.remove()
  for (const [index, { name }] of optionsConfig.settings.hiddenChannels.entries()) {
    $hiddenChannels.appendChild(
      h(
        'section',
        { className: 'option' },
        h(
          'div',
          { className: 'option-row hidden-channel' },
          h('span', null, name),
          h(
            'button',
            {
              type: 'button',
              onclick() {
                optionsConfig.settings.hiddenChannels =
                  optionsConfig.settings.hiddenChannels.filter((_, i) => i != index)
                storeConfigChanges({
                  settings: { hiddenChannels: optionsConfig.settings.hiddenChannels },
                })
                updateDisplay()
              },
            },
            '×',
          ),
        ),
      ),
    )
  }
}
//#endregion

//#region Main
async function main() {
  await refreshConfiguration()
  $form.addEventListener('change', onFormChanged)
  for (const $label of $collapsibleLabels) $label.addEventListener('click', onToggleCollapse)
  $hiddenChannelsDetails.addEventListener('toggle', updateHiddenChannelsDisplay)
  chrome.storage.local.onChanged.addListener(onStorageChanged)
  featureSearchController.connect()
  settingsTransferController.connect()
  for (const $tab of $tabs) {
    $tab.addEventListener('click', onTabClick)
    $tab.addEventListener('keydown', onTabKeyDown)
  }
  document.getElementById('enabledToggle').addEventListener('click', () => {
    optionsConfig.enabled = !optionsConfig.enabled
    void storeConfigChanges({ enabled: optionsConfig.enabled })
    updateDisplay()
  })
  $body.classList.toggle('debug', Boolean(optionsConfig.debug || optionsConfig.debugManualHiding))
  if (!optionsConfig.debug && !optionsConfig.debugManualHiding) {
    const $version = document.querySelector('#version')
    const $debugCountdown = document.querySelector('#debugCountdown')
    let debugCountdown = 5

    function onClick(e) {
      if (e.target === $version || $version.contains(/** @type {Node} */ (e.target))) {
        debugCountdown--
      } else {
        debugCountdown = 5
      }

      if (debugCountdown == 0) {
        $body.classList.add('debug')
        $debugCountdown.textContent = ''
        $form.removeEventListener('click', onClick)
      } else if (debugCountdown <= 3) {
        $debugCountdown.textContent = ` (${debugCountdown})`
      }
    }

    $form.addEventListener('click', onClick)
  }
}

main().catch((error) => console.error('[options]', error))
//#endregion

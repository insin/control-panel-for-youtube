import fs from 'node:fs'
import path from 'node:path'

import { sortProperties } from '../lib.mjs'

/** @type {Record<string, Record<string, string>>} */
const locales = JSON.parse(fs.readFileSync('./base-locales.json', 'utf-8'))

const desktopMessagesKeys = {
  SHARE: 'SHARE_LABEL',
}

const mobileMessagesKeys = {
  SEARCH: 'SEARCH',
  SHORTS: 'SHORTS_TAB_LABEL',
}

const playerJsExtractors = {
  EXPERIENCING_INTERRUPTIONS: (src) => {
    const supportUrl = 'answer/3037019#check_ad_blockers'
    const supportUrlIndex = src.indexOf(supportUrl)
    if (supportUrlIndex == -1) return null

    const start = Math.max(0, supportUrlIndex - 1200)
    const toastSrc = src.slice(start, supportUrlIndex)
    const textMatches = Array.from(
      toastSrc.matchAll(/text:"((?:\\.|[^"\\])+)"/g),
      (match) => match[1],
    )

    if (textMatches.length < 2) return null

    return JSON.parse(`"${textMatches[textMatches.length - 2]}"`)
  },
}

function removeExtension(file, extension) {
  return file.slice(0, -extension.length)
}

for (const file of fs.readdirSync('./desktop')) {
  if (!file.endsWith('.html')) continue

  const localeCode = removeExtension(file, '.html')
  locales[localeCode] ??= {}
  const locale = locales[localeCode]
  const src = fs.readFileSync(path.join('desktop', file), 'utf8')
  for (const [key, code] of Object.entries(desktopMessagesKeys)) {
    const match = src.match(new RegExp(`"${code}":("[^"]+")`))
    if (match) {
      locale[key] = JSON.parse(match[1])
    } else {
      console.log('no match', { file, key, code })
    }
  }
}

for (const file of fs.readdirSync('./mobile')) {
  if (!file.endsWith('.html')) continue

  const localeCode = removeExtension(file, '.html')
  locales[localeCode] ??= {}
  const locale = locales[localeCode]
  const src = fs.readFileSync(path.join('mobile', file), 'utf8')
  for (const [key, code] of Object.entries(mobileMessagesKeys)) {
    const match = src.match(new RegExp(`"${code}":("[^"]+")`))
    if (match) {
      locale[key] = JSON.parse(match[1])
    } else {
      console.log('no match', { file, key, code })
    }
  }
}

for (const file of fs.readdirSync('./player-js')) {
  if (!file.endsWith('.js')) continue

  const localeCode = removeExtension(file, '.js')
  if (!Object.hasOwn(locales, localeCode)) {
    console.log('skipping player JS for unknown locale', { file, localeCode })
    continue
  }

  const locale = locales[localeCode]
  const src = fs.readFileSync(path.join('player-js', file), 'utf8')
  for (const [key, extract] of Object.entries(playerJsExtractors)) {
    const message = extract(src)
    if (message) {
      locale[key] = message
    } else {
      console.log('no match', { file, key })
    }
  }
}

for (const [localeCode, locale] of Object.entries(locales)) {
  locales[localeCode] = sortProperties(locale)
}

fs.writeFileSync('locales.js', `const locales = ${JSON.stringify(locales, null, 2)}`, 'utf8')

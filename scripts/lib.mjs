/**
 * @param {Record<string, any>} locale
 */
export function sortProperties(locale) {
  const entries = Object.entries(locale)
  entries.sort(([a], [b]) => {
    if (a < b) return -1
    if (a > b) return 1
    return 0
  })
  return Object.fromEntries(entries)
}

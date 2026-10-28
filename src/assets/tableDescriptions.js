import { resolveDescriptionCitations } from './tools.js'

/** Shorten source text before citation expansion, without splitting [[reference-id]]. */
export function truncateTableText(text, maxLength = 150) {
  if (text.length <= maxLength) return text
  let end = maxLength
  for (const match of text.matchAll(/\[\[[^\]]+\]\]/g)) {
    if (match.index < end && match.index + match[0].length > end) {
      end = match.index
      break
    }
  }
  return `${text.slice(0, end).trimEnd()}...`
}

/**
 * Relationship rows may describe a different object than the one they link to.
 * An explicit descriptionReferences array takes priority, including when empty.
 * Lightweight object rows recover their references from the active release.
 */
export function resolveTableDescription(text, row, getObjectById, maxLength = Infinity) {
  const references =
    row.descriptionReferences ?? row.references ?? getObjectById(row.id)?.references ?? []
  return resolveDescriptionCitations(truncateTableText(text, maxLength), references)
}

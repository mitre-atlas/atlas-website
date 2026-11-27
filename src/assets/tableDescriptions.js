import { resolveDescriptionCitations } from './citations.js'

export function getFirstParagraph(text) {
  return typeof text === 'string'
    ? text
        .trim()
        .split(/\n\s*\n/)[0]
        ?.trim() || ''
    : ''
}

/**
 * Prepare once, before collecting citations. Relationship descriptions remain
 * complete; summary rows use the same excerpt on every screen size.
 */
export function prepareTableDescription(row, getObjectById, summary = true) {
  return {
    ...row,
    displayDescription:
      row.displayDescription ??
      (summary ? getFirstParagraph(row.description) : row.description || ''),
    descriptionReferences: getTableReferences(row, getObjectById),
  }
}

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
export function getTableReferences(row, getObjectById) {
  return row.descriptionReferences ?? row.references ?? getObjectById(row.id)?.references ?? []
}

export function resolveTableDescription(
  text,
  row,
  getObjectById,
  maxLength = Infinity,
  resolve = resolveDescriptionCitations
) {
  const references = getTableReferences(row, getObjectById)
  return resolve(truncateTableText(text, maxLength), references)
}

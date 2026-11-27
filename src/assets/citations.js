const normalize = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

function visit(description, references, replace) {
  const refs = Array.isArray(references) ? references : []
  const byId = new Map()
  refs.forEach((reference, index) => {
    const id = normalize(reference?.id)
    if (id && !byId.has(id)) byId.set(id, index)
  })
  return (typeof description === 'string' ? description : '').replace(
    /\[\[([^\]]+)\]\]/g,
    (match, rawId) => {
      const id = normalize(rawId)
      let index = byId.get(id)
      if (index === undefined && /^\d+$/.test(id)) {
        const numericIndex = Number(id) - 1
        if (numericIndex >= 0 && numericIndex < refs.length) index = numericIndex
      }
      return replace(match, rawId, index, refs[index])
    }
  )
}

/**
 * Reference arrays retain their source scope: local IDs and numeric fallbacks
 * are never looked up in the combined page bibliography. Callers pass the
 * original source arrays, including for incoming relationships.
 */
export function createCitationRegistry(entries = [], primaryReferences = []) {
  const numbersBySource = new Map()
  const orderedReferences = []
  function register(references, index, reference) {
    if (!numbersBySource.has(references)) numbersBySource.set(references, new Map())
    const numbers = numbersBySource.get(references)
    if (!numbers.has(index)) {
      orderedReferences.push(reference)
      numbers.set(index, orderedReferences.length)
    }
  }
  for (const { description, references = [] } of entries) {
    visit(description, references, (match, rawId, index, reference) => {
      if (index !== undefined) register(references, index, reference)
      return match
    })
  }
  const additionalReferences = primaryReferences.filter(
    (_, index) => !numbersBySource.get(primaryReferences)?.has(index)
  )

  function resolve(description, references = []) {
    const citedReferences = []
    const citedReferenceNumbers = []
    const missingReferenceIds = new Set()
    const seen = new Set()
    const output = visit(description, references, (match, rawId, index, reference) => {
      const number = numbersBySource.get(references)?.get(index)
      if (number === undefined) {
        missingReferenceIds.add(rawId.trim())
        return match
      }
      if (!seen.has(number)) {
        seen.add(number)
        citedReferences.push(reference)
        citedReferenceNumbers.push(number)
      }
      const url = typeof reference?.url === 'string' ? reference.url.trim() : ''
      return url
        ? `<sup><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">[${number}]</a></sup>`
        : `<sup>[${number}]</sup>`
    })
    return {
      description: output,
      citedReferences,
      citedReferenceNumbers,
      orderedReferences,
      additionalReferences,
      missingReferenceIds: [...missingReferenceIds],
    }
  }
  return { resolve, orderedReferences, additionalReferences }
}

export function resolveDescriptionCitations(description, references = []) {
  const refs = Array.isArray(references) ? references : []
  return createCitationRegistry([{ description, references: refs }], refs).resolve(
    description,
    refs
  )
}

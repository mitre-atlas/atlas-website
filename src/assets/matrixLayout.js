/** Keep only the final word and its ATT&CK marker together, without forcing a line break. */
export function splitMatrixName(name = '') {
  const normalized = name.trim().replace(/\s+/g, ' ')
  const lastSpace = normalized.lastIndexOf(' ')
  return { prefix: normalized.slice(0, lastSpace + 1), lastWord: normalized.slice(lastSpace + 1) }
}

/** Keep each ID once per column, preferring a subtechnique's place below its parent. */
export function getFlatMatrixTechniques(techniques = []) {
  const nestedIds = new Set(
    techniques.flatMap((technique) => (technique.subtechniques || []).map((child) => child.id))
  )
  const seen = new Set()
  const parents = techniques.filter((technique) => {
    if (nestedIds.has(technique.id) || seen.has(technique.id)) return false
    seen.add(technique.id)
    return true
  })
  return parents.map((technique) => ({
    ...technique,
    subtechniques: (technique.subtechniques || []).filter((child) => {
      if (seen.has(child.id)) return false
      seen.add(child.id)
      return true
    }),
  }))
}

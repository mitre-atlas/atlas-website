export function getAssociatedEntities(value) {
  return Array.isArray(value)
    ? value.filter((entry) => entry && typeof entry.name === 'string' && entry.name.trim())
    : []
}

/** Search the structured field without replacing its authored data with display text. */
export function filterAssociatedEntities(value, query) {
  const text = getAssociatedEntities(value)
    .map((entry) =>
      [entry.name, typeof entry.description === 'string' ? entry.description : ''].join(' ')
    )
    .join(' ')
  return text.toLocaleLowerCase().indexOf(String(query ?? '').toLocaleLowerCase())
}

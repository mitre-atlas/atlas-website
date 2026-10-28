const PAGE_FILTERS = {
  entities: [{ key: 'entity-type', label: 'Entity Type' }],
  software: [
    { key: 'software-type', label: 'Software Type' },
    { key: 'software-categories', label: 'Software Category' },
  ],
  techniques: [
    { key: 'maturity', label: 'Maturity' },
    { key: 'platforms', label: 'Platform' },
    { key: 'tactics', label: 'Tactic' },
  ],
  studies: [{ key: 'type', label: 'Case Study Type', termGroup: 'case-study-type' }],
}

function valuesFor(item, key, getObject) {
  let value = item[key]
  // Match the tactic inheritance used on subtechnique detail pages.
  if (key === 'tactics' && !value?.length && item['subtechnique-of']) {
    value = getObject(item['subtechnique-of'])?.tactics
  }
  return (Array.isArray(value) ? value : [value]).filter(
    (entry) => typeof entry === 'string' && entry.length > 0
  )
}

/** Options always come from the full input list, not the filtered results. */
export function getTableFilters(items, page, getObject = () => undefined, catalog = {}) {
  const definitions = [
    ...(PAGE_FILTERS[page] || []),
    // Preserve existing mitigation filters' all-selected-values matching.
    { key: 'categories', label: 'category', match: 'all' },
    { key: 'lifecycle-phases', label: 'lifecycle phase', match: 'all' },
  ]
  return definitions
    .map((definition) => {
      const terms = catalog[definition.termGroup || definition.key]?.values || []
      const values = [
        ...new Set(items.flatMap((item) => valuesFor(item, definition.key, getObject))),
      ]
      const options = values.map((value) => ({
        value,
        title:
          definition.key === 'tactics'
            ? getObject(value)?.name || value
            : terms.find((term) => term.value === value)?.label || value,
      }))
      options.sort((a, b) => {
        const indexA = terms.findIndex((term) => term.value === a.value)
        const indexB = terms.findIndex((term) => term.value === b.value)
        return (
          (indexA < 0 ? Infinity : indexA) - (indexB < 0 ? Infinity : indexB) ||
          a.title.localeCompare(b.title)
        )
      })
      return { ...definition, label: `Filter by ${definition.label}`, options }
    })
    .filter((definition) => definition.options.length > 0)
}

export function filterTableItems(items, definitions, selections, getObject = () => undefined) {
  return items.filter((item) =>
    definitions.every(({ key, match }) => {
      const selected = selections[key] || []
      if (!selected.length) return true
      const values = valuesFor(item, key, getObject)
      return match === 'all'
        ? selected.every((value) => values.includes(value))
        : selected.some((value) => values.includes(value))
    })
  )
}

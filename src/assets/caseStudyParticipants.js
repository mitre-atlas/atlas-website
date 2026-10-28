/** Unique linked identities, in authored order; reporting never implies attribution. */
export function getCaseStudyParticipants(sections, field = 'actor') {
  const relationshipType = field === 'reporter' ? 'reported-by' : 'attributed-to'
  const byId = new Map()
  for (const section of sections.filter((item) => item.relationshipType === relationshipType)) {
    for (const row of section.rows) {
      if (!byId.has(row.object.id)) byId.set(row.object.id, { object: row.object, purposes: [] })
      const entity = byId.get(row.object.id)
      const purpose = field === 'actor' ? row.relationship['activity-purpose'] : null
      if (purpose && !entity.purposes.includes(purpose)) entity.purposes.push(purpose)
    }
  }
  return [...byId.values()]
}

export function formatCaseStudyParticipants(study, sections, field) {
  return [
    ...getCaseStudyParticipants(sections, field).map((entry) => entry.object.name),
    study[field],
  ]
    .filter(Boolean)
    .join(', ')
}

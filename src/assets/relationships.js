// Keep endpoint types explicit: `uses` connects several different object types.
const RELATIONSHIP_SECTIONS = [
  {
    type: 'reported-by',
    source: 'case-study',
    target: 'entity',
    outgoing: 'Reporting Entities',
    incoming: 'Reported Case Studies',
  },
  {
    type: 'attributed-to',
    source: 'case-study',
    target: 'entity',
    outgoing: 'Attributed Entities',
    incoming: 'Attributed Case Studies',
    purpose: true,
  },
  {
    type: 'uses',
    source: 'entity',
    target: 'technique',
    outgoing: 'Techniques Used',
    incoming: 'Entities Using This Technique',
    purpose: true,
  },
  {
    type: 'implements',
    source: 'software',
    target: 'technique',
    outgoing: 'Techniques Implemented',
    incoming: 'Software Implementing This Technique',
  },
  {
    type: 'uses',
    source: 'entity',
    target: 'software',
    outgoing: 'Software Used',
    incoming: 'Entities Using This Software',
  },
  {
    type: 'uses',
    source: 'case-study',
    target: 'software',
    outgoing: 'Software Used',
    incoming: 'Case Studies Using This Software',
    softwareType: true,
  },
]

export const CONTEXT_RELATIONSHIP_TYPES = new Set(RELATIONSHIP_SECTIONS.map(({ type }) => type))

export function getRelationshipSections(object, objectsById, index) {
  if (!object) return []
  const outgoing = index.outgoingBySourceId?.[object.id] || {}
  const incoming = index.incomingByTargetId?.[object.id] || []
  return RELATIONSHIP_SECTIONS.flatMap((definition) => {
    const isSource = object['object-type'] === definition.source
    const isTarget = object['object-type'] === definition.target
    if (!isSource && !isTarget) return []
    const relationships = isSource ? outgoing[definition.type] || [] : incoming
    const rows = relationships.flatMap((relationship) => {
      if (relationship['relationship-type'] !== definition.type) return []
      const source = objectsById[relationship.source]
      const target = objectsById[relationship.target]
      if (
        source?.['object-type'] !== definition.source ||
        target?.['object-type'] !== definition.target
      )
        return []
      return [
        {
          object: isSource ? target : source,
          relationship,
          references: source.references || [],
        },
      ]
    })
    return rows.length
      ? [
          {
            key: `${definition.type}-${definition.source}-${definition.target}`,
            relationshipType: definition.type,
            showInBody: !(['attributed-to', 'reported-by'].includes(definition.type) && isSource),
            showDescription: definition.type !== 'attributed-to',
            title: isSource ? definition.outgoing : definition.incoming,
            showPurpose: Boolean(definition.purpose),
            showSoftwareType: Boolean(definition.softwareType && isSource),
            rows,
          },
        ]
      : []
  })
}

/** Direct examples of a technique, ordered by case study, entity, then software. */
export function getProcedureExamples(technique, caseStudies = [], sections = []) {
  if (technique?.['object-type'] !== 'technique') return []

  const examples = []
  const seenStudies = new Set()
  for (const study of caseStudies) {
    if (!study || seenStudies.has(study.id)) continue
    seenStudies.add(study.id)
    ;(study.attack_chain || []).forEach((step, index) => {
      if (step.technique !== technique.id) return
      examples.push({
        key: JSON.stringify(['case-study', study.id, step.step, index]),
        source: study,
        technique,
        description: step.description || '',
        references: study.references || [],
      })
    })
  }

  for (const [sourceType, relationshipType] of [
    ['entity', 'uses'],
    ['software', 'implements'],
  ]) {
    for (const section of sections) {
      if (section.relationshipType !== relationshipType) continue
      section.rows.forEach((row, index) => {
        if (row.object?.['object-type'] !== sourceType || row.relationship.target !== technique.id)
          return
        examples.push({
          key: JSON.stringify([section.key, row.object.id, technique.id, index]),
          source: row.object,
          technique,
          description: row.relationship.description || '',
          references: row.references || [],
        })
      })
    }
  }
  return examples
}

/** Combine direct examples without collecting the same technique twice. */
export function aggregateProcedureExamples(contexts = []) {
  const seenTechniques = new Set()
  const examples = []
  for (const { technique, caseStudies, sections } of contexts) {
    if (!technique || seenTechniques.has(technique.id)) continue
    seenTechniques.add(technique.id)
    examples.push(...getProcedureExamples(technique, caseStudies, sections))
  }
  const sourceOrder = { 'case-study': 0, entity: 1, software: 2 }
  return examples.sort(
    (a, b) => sourceOrder[a.source['object-type']] - sourceOrder[b.source['object-type']]
  )
}

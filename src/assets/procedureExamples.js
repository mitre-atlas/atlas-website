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
          key: JSON.stringify([section.key, row.object.id, index]),
          source: row.object,
          description: row.relationship.description || '',
          references: row.references || [],
        })
      })
    }
  }
  return examples
}

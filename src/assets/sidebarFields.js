import { dataObjectToPluralTitle, isDataObjectArray } from './dataHelpers.js'

export function isSidebarCount(key, value) {
  if (key === 'associated-entities') return false
  return (
    (key.startsWith('number-of-') && typeof value === 'number') ||
    (isDataObjectArray(value) && value.length > 6)
  )
}

export function orderSidebarFields(fields) {
  const entries = Object.entries(fields)
  return Object.fromEntries([
    ...entries.filter(([key, value]) => !isSidebarCount(key, value)),
    ...entries.filter(([key, value]) => isSidebarCount(key, value)),
  ])
}

const relationshipCountDescriptions = {
  'number-of-reporting-entities': 'Number of Entities that reported this Case Study.',
  'number-of-reported-case-studies': 'Number of Case Studies reported by this Entity.',
  'number-of-attributed-entities': 'Number of Entities this Case Study is attributed to.',
  'number-of-attributed-case-studies': 'Number of Case Studies attributed to this Entity.',
  'number-of-techniques-used': 'Number of Techniques this Entity uses.',
  'number-of-entities-using-this-technique': 'Number of Entities that use this Technique.',
  'number-of-techniques-implemented': 'Number of Techniques this Software implements.',
  'number-of-software-implementing-this-technique':
    'Number of Software objects that implement this Technique.',
  'number-of-software-used': 'Number of Software objects this object uses.',
  'number-of-entities-using-this-software': 'Number of Entities that use this Software.',
  'number-of-case-studies-using-this-software':
    'Number of Case Studies that use this Software.',
}

export function getSidebarCountDescription(key) {
  if (relationshipCountDescriptions[key]) return relationshipCountDescriptions[key]
  const label = key.startsWith('number-of-')
    ? key.slice('number-of-'.length).replace(/-/g, ' ')
    : dataObjectToPluralTitle(key)
  const objectLabel = label.replace(/\b\w/g, (letter) => letter.toUpperCase())
  return `Number of ${objectLabel} associated with this object.`
}
